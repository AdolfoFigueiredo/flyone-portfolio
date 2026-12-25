"use server";

import { after } from "next/server";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  ForbiddenError,
  PROFILE_COOKIE,
  assertStaff,
  audit,
  getActiveContext,
} from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  enqueueMatchRequestNotification,
  processOutboxItem,
  retryOutboxItem,
} from "@/lib/notifications";
import { allowSubmission } from "@/lib/throttle";
import { uploadFile, removeFile } from "@/lib/upload";
import { luandaInputToISO } from "@/lib/utils";
import type { Match, MatchRequest } from "@/lib/types";

export type ActionState = {
  error?: string;
  success?: boolean;
  message?: string;
};

const text = (formData: FormData, key: string) =>
  String(formData.get(key) ?? "").trim();

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ForbiddenError) return error.message;
  if (error instanceof Error && /duplicate|unique/i.test(error.message)) {
    return "Já existe um registo com esses dados.";
  }
  return fallback;
}

async function clientIp(): Promise<string> {
  const store = await headers();
  return (
    store.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    store.get("x-real-ip") ||
    "local"
  );
}

function safeNext(value: string): string {
  if (value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/entrar")) {
    return value;
  }
  return "/painel";
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

/* -------------------------------------------------------------------------- */
/* Auth + perfis                                                              */
/* -------------------------------------------------------------------------- */

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
});

export async function signIn(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = credentialsSchema.safeParse({
    email: text(formData, "email").toLowerCase(),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) return { error: "Email ou palavra-passe inválidos." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Email ou palavra-passe incorretos." };

  const context = await getActiveContext();
  if (!context) {
    await supabase.auth.signOut();
    return { error: "Esta conta ainda não tem um perfil ativo. Pede acesso ao administrador." };
  }

  redirect(safeNext(text(formData, "next")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const store = await cookies();
  store.delete(PROFILE_COOKIE);
  redirect("/");
}

export async function switchProfile(formData: FormData) {
  const context = await getActiveContext();
  if (!context) redirect("/entrar");

  const profileId = text(formData, "profile_id");
  const target = context.profiles.find((profile) => profile.id === profileId);
  if (!target) return;

  const store = await cookies();
  store.set(PROFILE_COOKIE, target.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  const destination = text(formData, "redirect_to");
  redirect(destination.startsWith("/painel") ? destination : "/painel");
}

/* -------------------------------------------------------------------------- */
/* Visitantes: pedido de jogo                                                 */
/* -------------------------------------------------------------------------- */

const requestSchema = z.object({
  team_name: z.string().min(2).max(90),
  contact_name: z.string().min(2).max(90),
  phone: z.string().min(6).max(30),
  email: z.union([z.literal(""), z.email()]),
  kind: z.enum(["friendly", "bet", "championship"]),
  message: z.string().max(1500),
  venue: z.string().max(120),
  city: z.string().max(80),
});

export async function submitMatchRequest(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    // honeypot
    if (text(formData, "website")) return { success: true, message: "Pedido enviado." };
    if (formData.get("consent") !== "on") {
      return { error: "É necessário aceitar a política de privacidade." };
    }

    const parsed = requestSchema.safeParse({
      team_name: text(formData, "team_name"),
      contact_name: text(formData, "contact_name"),
      phone: text(formData, "phone"),
      email: text(formData, "email").toLowerCase(),
      kind: text(formData, "kind") || "friendly",
      message: text(formData, "message"),
      venue: text(formData, "venue"),
      city: text(formData, "city"),
    });
    if (!parsed.success) return { error: "Verifica os dados obrigatórios do pedido." };

    const preferred = luandaInputToISO(text(formData, "preferred_date"));
    if (!preferred) return { error: "Indica a data pretendida." };
    if (new Date(preferred).getTime() < Date.now()) {
      return { error: "A data pretendida tem de estar no futuro." };
    }
    const alternativeRaw = text(formData, "alternative_date");
    const alternative = alternativeRaw ? luandaInputToISO(alternativeRaw) : null;
    if (alternativeRaw && !alternative) return { error: "Data alternativa inválida." };

    const ip = await clientIp();
    if (!(await allowSubmission("match-request", ip, 5, 60))) {
      return { error: "Demasiados pedidos. Tenta novamente dentro de uma hora." };
    }

    const db = createAdminClient();
    let attachmentPath = "";
    try {
      const uploaded = await uploadFileForRequest(formData, "requests");
      attachmentPath = uploaded ?? "";
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Não foi possível carregar o ficheiro." };
    }

    const { data: request, error } = await db
      .from("match_requests")
      .insert({
        ...parsed.data,
        preferred_date: preferred,
        alternative_date: alternative,
        attachment_path: attachmentPath,
      })
      .select("id")
      .single();

    if (error || !request) {
      if (attachmentPath) await removeFile(attachmentPath, "requests");
      return { error: "Não foi possível enviar o pedido. Tenta novamente." };
    }

    try {
      const outboxId = await enqueueMatchRequestNotification(request.id);
      after(async () => {
        await processOutboxItem(outboxId);
      });
    } catch (notifyError) {
      console.error("Falha ao enfileirar notificação:", notifyError);
    }

    revalidateAll();
    return { success: true, message: "Pedido enviado." };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível enviar o pedido. Tenta novamente.") };
  }
}

/** Upload opcional específico do formulário público (aceita imagem ou PDF). */
async function uploadFileForRequest(formData: FormData, prefix: string) {
  const file = formData.get("attachment");
  if (!(file instanceof File) || file.size === 0) return null;
  return uploadFile(file, prefix, { bucket: "requests", allowPdf: true });
}

/* -------------------------------------------------------------------------- */
/* Admin: pedidos                                                             */
/* -------------------------------------------------------------------------- */

export async function decideMatchRequest(formData: FormData): Promise<void> {
  const context = await assertStaff();
  const id = text(formData, "id");
  const decision = text(formData, "decision");
  if (!id || !["contacted", "accepted", "declined"].includes(decision)) return;

  const db = createAdminClient();
  const patch: Record<string, unknown> = {
    status: decision,
    handled_by: context.userId,
  };
  const notes = text(formData, "internal_notes");
  if (notes) patch.internal_notes = notes;

  const { error } = await db.from("match_requests").update(patch).eq("id", id);
  if (error) return;

  await audit(context, `request.${decision}`, "match_request", id);
  revalidateAll();

  if (decision === "accepted") {
    redirect(`/painel/jogos/novo?pedido=${id}`);
  }
  redirect(`/painel/pedidos/${id}`);
}

export async function retryNotification(formData: FormData): Promise<void> {
  await assertStaff();
  const id = text(formData, "id");
  if (!id) return;
  await retryOutboxItem(id);
  revalidatePath("/painel/pedidos");
  const requestId = text(formData, "request_id");
  if (requestId) revalidatePath(`/painel/pedidos/${requestId}`);
}

/* -------------------------------------------------------------------------- */
/* Presenças / convocados                                                     */
/* -------------------------------------------------------------------------- */

export async function confirmPresence(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const slug = text(formData, "match_slug");
    const status = text(formData, "response") === "out" ? "out" : "in";
    const mode = text(formData, "mode");
    const db = createAdminClient();

    const { data: matchData } = await db
      .from("matches")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    const match = matchData as Match | null;
    if (!match) return { error: "Jogo não encontrado." };
    if (match.status !== "scheduled" || new Date(match.starts_at).getTime() <= Date.now()) {
      return { error: "Este jogo já não aceita confirmações." };
    }
    if (new Date(match.rsvp_deadline).getTime() <= Date.now()) {
      return { error: "O prazo para confirmar presença já terminou." };
    }

    if (mode === "player") {
      const context = await getActiveContext();
      if (!context || context.profile.role !== "player" || !context.profile.player_id) {
        return { error: "Entra com um perfil de jogador para confirmares a tua presença." };
      }

      const existing = await db
        .from("attendances")
        .select("id")
        .eq("match_id", match.id)
        .eq("player_id", context.profile.player_id)
        .maybeSingle();

      if (existing.data) {
        const { error } = await db
          .from("attendances")
          .update({
            status,
            note: text(formData, "note").slice(0, 300),
            source: "player",
            created_by: context.userId,
          })
          .eq("id", existing.data.id);
        if (error) return { error: "Não foi possível guardar a confirmação." };
      } else {
        const { error } = await db.from("attendances").insert({
          match_id: match.id,
          player_id: context.profile.player_id,
          status,
          source: "player",
          note: text(formData, "note").slice(0, 300),
          created_by: context.userId,
        });
        if (error) return { error: "Não foi possível guardar a confirmação." };
      }

      revalidateAll();
      return {
        success: true,
        message: status === "in" ? "Presença confirmada. Estás na lista." : "Marcaste que não podes estar presente.",
      };
    }

    if (text(formData, "website")) return { success: true, message: "Confirmação enviada." };

    const name = text(formData, "guest_name");
    const phone = text(formData, "guest_phone");
    if (name.length < 2 || phone.length < 6) {
      return { error: "Indica o teu nome e um contacto telefónico." };
    }
    if (status === "out") {
      return { error: "Visitantes só podem confirmar presença." };
    }

    const ip = await clientIp();
    if (!(await allowSubmission("guest-presence", ip, 8, 60))) {
      return { error: "Demasiadas tentativas. Tenta novamente mais tarde." };
    }

    const existingGuest = await db
      .from("attendances")
      .select("id")
      .eq("match_id", match.id)
      .eq("source", "guest")
      .eq("visitor_phone", phone)
      .maybeSingle();

    if (existingGuest.data) {
      const { error } = await db
        .from("attendances")
        .update({
          visitor_name: name.slice(0, 100),
          note: text(formData, "note").slice(0, 300),
          status: "in",
        })
        .eq("id", existingGuest.data.id);
      if (error) return { error: "Não foi possível registar a confirmação." };
    } else {
      const { error } = await db.from("attendances").insert({
        match_id: match.id,
        player_id: null,
        visitor_name: name.slice(0, 100),
        visitor_phone: phone.slice(0, 30),
        status: "in",
        source: "guest",
        note: text(formData, "note").slice(0, 300),
      });
      if (error) return { error: "Não foi possível registar a confirmação." };
    }

    revalidateAll();
    return {
      success: true,
      message: "Presença registada. A equipa técnica vai analisar a tua confirmação.",
    };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível registar a presença.") };
  }
}

export async function staffSetAttendance(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const context = await assertStaff();
    const matchId = text(formData, "match_id");
    const playerId = text(formData, "player_id");
    const status = text(formData, "status") === "out" ? "out" : "in";
    if (!matchId || !playerId) return { error: "Escolhe um jogador." };

    const db = createAdminClient();
    const existing = await db
      .from("attendances")
      .select("id")
      .eq("match_id", matchId)
      .eq("player_id", playerId)
      .maybeSingle();

    if (existing.data) {
      const { error } = await db
        .from("attendances")
        .update({ status, source: "staff", created_by: context.userId, note: "" })
        .eq("id", existing.data.id);
      if (error) return { error: error.message };
    } else {
      const { error } = await db.from("attendances").insert({
        match_id: matchId,
        player_id: playerId,
        status,
        source: "staff",
        created_by: context.userId,
      });
      if (error) return { error: error.message };
    }

    await audit(context, "attendance.set", "match", matchId, { playerId, status });
    revalidateAll();
    return { success: true, message: "Lista atualizada." };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível atualizar a presença.") };
  }
}

export async function removeAttendance(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const context = await assertStaff();
    const id = text(formData, "id");
    if (!id) return { error: "Registo inválido." };
    const db = createAdminClient();
    const { error } = await db.from("attendances").delete().eq("id", id);
    if (error) return { error: error.message };
    await audit(context, "attendance.remove", "attendance", id);
    revalidateAll();
    return { success: true };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível remover o registo.") };
  }
}

export type { MatchRequest };
