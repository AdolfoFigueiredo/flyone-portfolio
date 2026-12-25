import Link from "next/link";
import { Plus } from "lucide-react";

import ActionButton from "@/components/ActionButton";
import { ScoreLine } from "@/components/MatchCard";
import { requirePageContext } from "@/lib/auth";
import { deleteMatch } from "@/lib/content-actions";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Match } from "@/lib/types";
import { formatDateTime, kindLabel, kindTone, statusLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PanelMatchesPage() {
  const context = await requirePageContext(["admin", "coach"]);
  const db = createAdminClient();
  const [{ data: matchesData }, { data: attendanceData }] = await Promise.all([
    db.from("matches").select("*").order("starts_at", { ascending: false }),
    db.from("attendances").select("match_id, status, player_id"),
  ]);
  const matches = (matchesData ?? []) as Match[];
  const counts = new Map<string, { in: number; out: number; guests: number }>();
  for (const row of attendanceData ?? []) {
    const entry = counts.get(row.match_id) ?? { in: 0, out: 0, guests: 0 };
    if (!row.player_id) entry.guests += 1;
    else if (row.status === "in") entry.in += 1;
    else entry.out += 1;
    counts.set(row.match_id, entry);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="kicker">Calendário</p>
          <h2 className="display-title mt-1 text-3xl text-white">Jogos</h2>
        </div>
        <Link href="/painel/jogos/novo" className="btn-primary">
          <Plus size={15} /> Novo jogo
        </Link>
      </div>

      {matches.length === 0 ? (
        <div className="panel mt-6 p-8 text-center text-muted">Ainda não há jogos.</div>
      ) : (
        <div className="mt-6 grid gap-4">
          {matches.map((match) => {
            const count = counts.get(match.id) ?? { in: 0, out: 0, guests: 0 };
            return (
              <div key={match.id} className="panel p-4 md:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] ${kindTone(match.kind)}`}>
                        {kindLabel(match.kind)}
                      </span>
                      <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-white/70">
                        {statusLabel(match.status)}
                      </span>
                      <span className="text-xs text-muted">{formatDateTime(match.starts_at)}</span>
                    </div>
                    <p className="mt-2 font-display text-lg font-semibold uppercase text-white">
                      {match.home ? "FLYONE" : match.opponent} vs {match.home ? match.opponent : "FLYONE"}
                    </p>
                    <p className="text-xs text-muted">
                      {match.venue || "Local a definir"}
                      {match.competition ? ` · ${match.competition}` : ""}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-3 text-[0.68rem] uppercase tracking-wider text-muted">
                      <span className="text-emerald-300">Confirmados: {count.in}</span>
                      <span>Ausentes: {count.out}</span>
                      <span className="text-cyan">Visitantes: {count.guests}</span>
                    </div>
                  </div>
                  <div className="w-full max-w-[280px] shrink-0">
                    <ScoreLine match={match} />
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                  <Link href={`/painel/jogos/${match.id}`} className="btn-outline !py-2 !text-[0.68rem]">
                    Gerir jogo e presenças
                  </Link>
                  <Link href={`/jogos/${match.slug}`} target="_blank" className="text-xs uppercase tracking-wider text-muted hover:text-cyan">
                    Ver público ↗
                  </Link>
                  {context.profile.role === "admin" && (
                    <ActionButton
                      action={deleteMatch}
                      label="Eliminar"
                      hidden={{ id: match.id }}
                      confirm="Eliminar este jogo e todas as presenças associadas?"
                      successLabel="Eliminado."
                      className="text-xs text-red-400 hover:underline"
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
