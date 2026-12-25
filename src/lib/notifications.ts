import "server-only";

import { getSettings } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDateShort, formatTime } from "@/lib/utils";

function digits(value: string): string {
  return value.replace(/[^\d]/g, "");
}

async function sendWhatsAppText(to: string, body: string) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) {
    throw new Error("WhatsApp não configurado (WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID).");
  }

  const response = await fetch(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { preview_url: false, body },
      }),
    },
  );

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 500);
    throw new Error(`WhatsApp respondeu ${response.status}: ${detail}`);
  }
}

export async function enqueueMatchRequestNotification(requestId: string) {
  const db = createAdminClient();
  const { data, error } = await db
    .from("notification_outbox")
    .insert({
      event_type: "match_request.created",
      payload: { request_id: requestId },
      status: "pending",
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

/** Executa em background (Next `after`). Nunca lança para não afetar a resposta ao visitante. */
export async function processOutboxItem(outboxId: string) {
  const db = createAdminClient();
  const { data: item } = await db
    .from("notification_outbox")
    .select("*")
    .eq("id", outboxId)
    .maybeSingle();
  if (!item || item.status === "sent") return;

  const attempts = Number(item.attempts ?? 0) + 1;
  try {
    const settings = await getSettings();
    const to = digits(settings.admin_whatsapp);
    if (!to) throw new Error("Número de WhatsApp do admin não está definido nas definições.");

    const requestId = String((item.payload as Record<string, unknown>)?.request_id ?? "");
    const { data: request } = await db
      .from("match_requests")
      .select("id, team_name, contact_name, phone, preferred_date, kind, status")
      .eq("id", requestId)
      .maybeSingle();
    if (!request) throw new Error("Pedido associado já não existe.");
    if (request.status === "declined") {
      await db
        .from("notification_outbox")
        .update({
          status: "skipped",
          attempts,
          last_error: "Pedido recusado antes do envio.",
        })
        .eq("id", item.id);
      return;
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://flyonefc.vercel.app";
    const when = request.preferred_date
      ? `${formatDateShort(request.preferred_date)} às ${formatTime(request.preferred_date)}`
      : "data a combinar";
    const body = [
      "⚽ Novo pedido de jogo — FLYONE",
      `Equipa: ${request.team_name}`,
      `Responsável: ${request.contact_name} (${request.phone})`,
      `Data: ${when}`,
      `Ver e responder: ${siteUrl}/painel/pedidos/${request.id}`,
    ].join("\n");

    await sendWhatsAppText(to, body);
    await db
      .from("notification_outbox")
      .update({
        status: "sent",
        attempts,
        last_error: "",
        sent_at: new Date().toISOString(),
      })
      .eq("id", item.id);
  } catch (error) {
    await db
      .from("notification_outbox")
      .update({
        status: "failed",
        attempts,
        last_error: error instanceof Error ? error.message.slice(0, 400) : "Erro desconhecido",
      })
      .eq("id", item.id);
  }
}

export async function retryOutboxItem(outboxId: string) {
  const db = createAdminClient();
  await db
    .from("notification_outbox")
    .update({ status: "pending", last_error: "" })
    .eq("id", outboxId)
    .neq("status", "sent");
  await processOutboxItem(outboxId);
}
