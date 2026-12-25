import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { AccountProfile, Role } from "@/lib/types";

export const PROFILE_COOKIE = "flyone_profile";
export const STAFF_ROLES: Role[] = ["admin", "coach"];

export type SessionContext = {
  userId: string;
  email: string;
  profiles: AccountProfile[];
  profile: AccountProfile;
};

export class ForbiddenError extends Error {
  constructor(message = "Sem permissão para esta ação.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

const rolePriority: Record<Role, number> = { admin: 0, coach: 1, player: 2 };

export async function getActiveContext(): Promise<SessionContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const db = createAdminClient();
  const { data } = await db
    .from("account_profiles")
    .select("*")
    .eq("user_id", user.id)
    .eq("active", true);

  const profiles = ((data ?? []) as AccountProfile[]).sort((a, b) => {
    const byRole = rolePriority[a.role] - rolePriority[b.role];
    return byRole !== 0 ? byRole : a.created_at.localeCompare(b.created_at);
  });
  if (profiles.length === 0) return null;

  const cookieStore = await cookies();
  const selected = cookieStore.get(PROFILE_COOKIE)?.value;
  const profile = profiles.find((item) => item.id === selected) ?? profiles[0];

  return {
    userId: user.id,
    email: user.email ?? "",
    profiles,
    profile,
  };
}

/** Para Server Actions: lança erro em vez de redirecionar. */
export async function requireApiContext(allowed?: Role[]): Promise<SessionContext> {
  const context = await getActiveContext();
  if (!context) throw new ForbiddenError("Sessão inválida. Entra novamente.");
  if (allowed && !allowed.includes(context.profile.role)) {
    throw new ForbiddenError("O perfil ativo não tem permissão para esta ação.");
  }
  return context;
}

/** Para páginas: redireciona para o login ou para o painel. */
export async function requirePageContext(allowed?: Role[]): Promise<SessionContext> {
  const context = await getActiveContext();
  if (!context) redirect("/entrar?next=/painel");
  if (allowed && !allowed.includes(context.profile.role)) redirect("/painel?sem-permissao=1");
  return context;
}

export async function audit(
  context: Pick<SessionContext, "userId" | "profile">,
  action: string,
  entity: string,
  entityId = "",
  metadata: Record<string, unknown> = {},
) {
  const db = createAdminClient();
  await db.from("audit_log").insert({
    actor_user_id: context.userId,
    profile_id: context.profile.id,
    action,
    entity,
    entity_id: entityId,
    metadata,
  });
}

export async function assertStaff() {
  const context = await requireApiContext();
  if (!STAFF_ROLES.includes(context.profile.role)) {
    throw new ForbiddenError("Apenas admin ou treinador podem fazer esta operação.");
  }
  return context;
}
