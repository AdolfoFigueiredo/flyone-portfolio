import Link from "next/link";
import { Plus, UserRound } from "lucide-react";

import ActionButton from "@/components/ActionButton";
import { requirePageContext } from "@/lib/auth";
import { deletePlayer } from "@/lib/content-actions";
import { mediaUrl } from "@/lib/public";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Player } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PanelPlayersPage() {
  const context = await requirePageContext(["admin", "coach"]);
  const db = createAdminClient();
  const { data } = await db.from("players").select("*").order("num", { ascending: true });
  const players = (data ?? []) as Player[];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="kicker">Plantel</p>
          <h2 className="display-title mt-1 text-3xl text-white">Jogadores</h2>
        </div>
        <Link href="/painel/jogadores/novo" className="btn-primary">
          <Plus size={15} /> Novo jogador
        </Link>
      </div>

      {players.length === 0 ? (
        <div className="panel mt-6 p-8 text-center text-muted">Ainda não há jogadores.</div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {players.map((player) => {
            const photo = mediaUrl(player.photo);
            return (
              <div key={player.id} className="panel flex items-center gap-4 p-4">
                <div className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-card">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo} alt={player.name} className="h-full w-full object-cover object-top" />
                  ) : (
                    <UserRound size={22} className="text-muted" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-cyan">
                    #{player.num} · {player.position || "Jogador"}
                  </p>
                  <p className="truncate font-display text-base font-semibold uppercase text-white">{player.name}</p>
                  <span className={`mt-1 inline-block text-[0.62rem] uppercase tracking-wider ${player.active ? "text-emerald-300" : "text-muted"}`}>
                    {player.active ? "Ativo" : "Inativo"}
                  </span>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <Link href={`/painel/jogadores/${player.num}`} className="btn-outline !px-3 !py-1.5 !text-[0.62rem]">
                    Editar
                  </Link>
                  {context.profile.role === "admin" && player.active && (
                    <ActionButton
                      action={deletePlayer}
                      label="Desativar"
                      hidden={{ id: player.id }}
                      confirm={`Desativar ${player.name}? Deixa de aparecer no site público.`}
                      successLabel="Desativado."
                      className="text-[0.65rem] text-red-400 hover:underline"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
