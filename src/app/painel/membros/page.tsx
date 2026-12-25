import { UserRound } from "lucide-react";

import ActionButton from "@/components/ActionButton";
import MemberForm from "@/components/MemberForm";
import { requirePageContext } from "@/lib/auth";
import { removeAccountProfile } from "@/lib/content-actions";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AccountProfile, Player } from "@/lib/types";

export const dynamic = "force-dynamic";

const roleLabel: Record<string, string> = {
  admin: "Administrador",
  coach: "Treinador / Manager",
  player: "Jogador",
};

export default async function PanelMembersPage() {
  const context = await requirePageContext(["admin"]);
  const db = createAdminClient();
  const [{ data: profilesData }, { data: playersData }, { data: usersData }] = await Promise.all([
    db.from("account_profiles").select("*").order("created_at", { ascending: true }),
    db.from("players").select("*").eq("active", true).order("num", { ascending: true }),
    db.auth.admin.listUsers({ page: 1, perPage: 200 }),
  ]);

  const profiles = (profilesData ?? []) as AccountProfile[];
  const players = (playersData ?? []) as Player[];
  const emailById = new Map((usersData?.users ?? []).map((user) => [user.id, user.email ?? ""]));
  const linkedPlayerIds = new Set(profiles.filter((p) => p.player_id).map((p) => p.player_id as string));
  const availablePlayers = players.filter((player) => !linkedPlayerIds.has(player.id));

  const grouped = new Map<string, AccountProfile[]>();
  for (const profile of profiles) {
    const list = grouped.get(profile.user_id) ?? [];
    list.push(profile);
    grouped.set(profile.user_id, list);
  }

  return (
    <div className="space-y-9">
      <div>
        <p className="kicker">Acessos</p>
        <h2 className="display-title mt-1 text-3xl text-white">Membros</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Cada conta pode ter vários perfis (admin, treinador/manager e jogador) e alternar entre eles sem novo login.
        </p>
      </div>

      <section>
        <h3 className="font-display text-lg uppercase text-white">Contas existentes</h3>
        {grouped.size === 0 ? (
          <div className="panel mt-4 p-6 text-sm text-muted">Ainda não há membros.</div>
        ) : (
          <div className="mt-4 grid gap-4">
            {Array.from(grouped.entries()).map(([userId, accountProfiles]) => (
              <div key={userId} className="panel p-4 md:p-5">
                <div className="flex items-center gap-2">
                  <UserRound size={16} className="text-cyan" />
                  <p className="font-display text-base font-semibold uppercase text-white">
                    {accountProfiles[0]?.display_name || "Sem nome"}
                  </p>
                  <span className="text-xs text-muted">· {emailById.get(userId) || "Email indisponível"}</span>
                </div>
                <div className="mt-4 grid gap-2">
                  {accountProfiles.map((profile) => {
                    const linked = profile.player_id ? players.find((p) => p.id === profile.player_id) : null;
                    const isActiveSelf = profile.id === context.profile.id;
                    return (
                      <div key={profile.id} className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-black/15 px-3 py-2.5">
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {roleLabel[profile.role] ?? profile.role}
                            {linked ? ` · #${linked.num} ${linked.name}` : ""}
                          </p>
                          <p className="text-[0.65rem] uppercase tracking-wider text-muted">
                            {profile.display_name}
                            {isActiveSelf ? " · perfil ativo" : ""}
                            {profile.active ? "" : " · inativo"}
                          </p>
                        </div>
                        {!isActiveSelf && (
                          <ActionButton
                            action={removeAccountProfile}
                            label="Remover perfil"
                            hidden={{ id: profile.id }}
                            confirm={`Remover o perfil ${roleLabel[profile.role] ?? profile.role} desta conta?`}
                            successLabel="Removido."
                            className="text-xs text-red-400 hover:underline"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h3 className="font-display text-lg uppercase text-white">Criar membro</h3>
        <p className="mt-1 text-xs text-muted">
          Cria a conta com email e palavra-passe inicial. Entrega as credenciais por um canal seguro.
        </p>
        <div className="panel mt-4 p-5 md:p-7">
          <MemberForm players={availablePlayers.map((p) => ({ id: p.id, num: p.num, name: p.name }))} />
        </div>
      </section>
    </div>
  );
}
