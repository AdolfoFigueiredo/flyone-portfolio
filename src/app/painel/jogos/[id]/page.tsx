import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, UserX, X } from "lucide-react";

import ActionButton from "@/components/ActionButton";
import AttendanceForm from "@/components/AttendanceForm";
import MatchForm from "@/components/MatchForm";
import { requirePageContext } from "@/lib/auth";
import { removeAttendance } from "@/lib/actions";
import { deleteMatch } from "@/lib/content-actions";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Attendance, Match, Player } from "@/lib/types";
import { formatDateTime, kindLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ guardado?: string }>;
};

export default async function EditMatchPage({ params, searchParams }: Props) {
  const context = await requirePageContext(["admin", "coach"]);
  const { id } = await params;
  const query = await searchParams;
  const db = createAdminClient();

  const [{ data: matchData }, { data: privateData }, { data: attendanceData }, { data: playersData }] =
    await Promise.all([
      db.from("matches").select("*").eq("id", id).maybeSingle(),
      db.from("match_private").select("stake_notes, internal_notes").eq("match_id", id).maybeSingle(),
      db.from("attendances").select("*").eq("match_id", id).order("created_at", { ascending: true }),
      db.from("players").select("*").eq("active", true).order("num", { ascending: true }),
    ]);

  const match = matchData as Match | null;
  if (!match) notFound();
  const attendances = (attendanceData ?? []) as Attendance[];
  const players = (playersData ?? []) as Player[];
  const playerMap = new Map(players.map((player) => [player.id, player]));

  const official = attendances.filter((item) => item.player_id);
  const guests = attendances.filter((item) => item.source === "guest");

  return (
    <div className="space-y-8">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link href="/painel/jogos" className="text-xs uppercase tracking-wider text-cyan hover:underline">
              ← Jogos
            </Link>
            <h2 className="display-title mt-3 text-3xl text-white">
              FLYONE vs {match.opponent}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {kindLabel(match.kind)} · {formatDateTime(match.starts_at)} · {match.venue || "Local a definir"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href={`/jogos/${match.slug}`} target="_blank" className="btn-outline !py-2 !text-[0.68rem]">
              Ver público ↗
            </Link>
            <Link href={`/jogos/${match.slug}/confirmar`} target="_blank" className="btn-outline !py-2 !text-[0.68rem]">
              Página de confirmação ↗
            </Link>
            {context.profile.role === "admin" && (
              <ActionButton
                action={deleteMatch}
                label="Eliminar jogo"
                hidden={{ id: match.id }}
                confirm="Eliminar este jogo e todas as presenças?"
                successLabel="Eliminado."
                className="text-xs text-red-400 hover:underline"
              />
            )}
          </div>
        </div>
        {query.guardado && (
          <p className="mt-4 border border-emerald-400/25 bg-emerald-400/10 p-3 text-sm text-emerald-300">
            Jogo guardado.
          </p>
        )}
      </div>

      <section>
        <h3 className="font-display text-lg uppercase text-white">Presenças e convocados</h3>
        <p className="mt-1 text-xs text-muted">
          Prazo automático de confirmação: <strong className="text-white">{formatDateTime(match.rsvp_deadline)}</strong> (24h antes do jogo).
        </p>

        <div className="panel mt-4 p-5">
          <AttendanceForm matchId={match.id} players={players} />
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="panel p-5">
            <h4 className="font-display text-sm uppercase tracking-[0.16em] text-cyan">
              Lista oficial ({official.length})
            </h4>
            <div className="mt-4 space-y-2">
              {official.length === 0 && <p className="text-sm text-muted">Ninguém registado ainda.</p>}
              {official.map((item) => {
                const player = item.player_id ? playerMap.get(item.player_id) : null;
                return (
                  <div key={item.id} className="flex items-center justify-between gap-3 border border-white/10 bg-black/15 px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold uppercase text-white">
                        {player ? `#${player.num} ${player.name}` : "Jogador removido"}
                      </p>
                      <p className="text-[0.66rem] uppercase tracking-wider text-muted">
                        {item.status === "in" ? "Convocado" : "Não disponível"} · {item.source === "staff" ? "Equipa técnica" : "Próprio jogador"}
                        {item.note ? ` · ${item.note}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className={`flex h-7 w-7 items-center justify-center rounded-full border ${item.status === "in" ? "border-emerald-400/40 text-emerald-300" : "border-red-400/40 text-red-300"}`}>
                        {item.status === "in" ? <Check size={14} /> : <X size={14} />}
                      </span>
                      <ActionButton
                        action={removeAttendance}
                        label="Remover"
                        hidden={{ id: item.id }}
                        confirm="Remover este registo de presença?"
                        successLabel="Removido."
                        className="text-[0.65rem] text-red-400 hover:underline"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-muted">
              A lista pública só é mostrada depois do prazo e inclui apenas jogadores do plantel com presença confirmada (nome e número).
            </p>
          </div>

          <div className="panel p-5">
            <h4 className="font-display text-sm uppercase tracking-[0.16em] text-cyan">
              Confirmações de visitantes ({guests.length})
            </h4>
            <p className="mt-1 text-xs text-muted">
              Ficam separadas da lista oficial. Para convocar um visitante, adiciona-o ao plantel e usa o formulário acima.
            </p>
            <div className="mt-4 space-y-2">
              {guests.length === 0 && <p className="text-sm text-muted">Sem confirmações de visitantes.</p>}
              {guests.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 border border-cyan/20 bg-cyan/5 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold uppercase text-white">
                      {item.visitor_name || "Visitante"}
                    </p>
                    <p className="text-[0.66rem] uppercase tracking-wider text-muted">
                      {item.visitor_phone || "Sem telefone"}
                      {item.note ? ` · ${item.note}` : ""}
                    </p>
                  </div>
                  <ActionButton
                    action={removeAttendance}
                    label="Remover"
                    hidden={{ id: item.id }}
                    confirm="Remover esta confirmação de visitante?"
                    successLabel="Removido."
                    className="text-[0.65rem] text-red-400 hover:underline"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <h3 className="font-display text-lg uppercase text-white">Editar jogo</h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
          <UserX size={13} /> Os dados marcados como privados nunca aparecem no site público.
        </p>
        <div className="panel mt-4 p-5 md:p-7">
          <MatchForm
            match={match}
            privateData={(privateData as { stake_notes: string; internal_notes: string } | null) ?? null}
          />
        </div>
      </section>
    </div>
  );
}
