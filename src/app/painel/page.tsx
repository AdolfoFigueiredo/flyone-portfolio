import Link from "next/link";
import { AlertTriangle, Bell, CalendarDays, CheckCircle2, FileText, Inbox, Users } from "lucide-react";

import { ScoreLine } from "@/components/MatchCard";
import PresenceForm from "@/components/PresenceForm";
import { requirePageContext } from "@/lib/auth";
import { getNextMatch, isDeadlinePassed } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate, formatDateTime, formatTime, requestStatusLabel } from "@/lib/utils";
import type { Attendance, MatchRequest, Player } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PanelHome() {
  const context = await requirePageContext();
  const db = createAdminClient();

  if (context.profile.role === "player") {
    const playerId = context.profile.player_id;
    const { data: playerData } = await db.from("players").select("*").eq("id", playerId).maybeSingle();
    const player = playerData as Player | null;
    const nextMatch = await getNextMatch();
    let attendance: Attendance | null = null;
    if (nextMatch && playerId) {
      const { data } = await db
        .from("attendances")
        .select("*")
        .eq("match_id", nextMatch.id)
        .eq("player_id", playerId)
        .maybeSingle();
      attendance = (data as Attendance | null) ?? null;
    }
    const deadlinePassed = nextMatch ? isDeadlinePassed(nextMatch) : false;

    return (
      <div className="space-y-7">
        <div>
          <p className="kicker">Área do jogador</p>
          <h2 className="display-title mt-2 text-3xl text-white">A tua próxima chamada</h2>
          <p className="mt-2 text-sm text-muted">
            Perfil ligado a {player ? `#${player.num} ${player.name}` : "um jogador do plantel"}.
          </p>
        </div>

        {!nextMatch ? (
          <div className="panel p-8 text-center text-muted">Não há próximo jogo marcado.</div>
        ) : (
          <div className="panel p-5 md:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-2xl font-semibold uppercase text-white">FLYONE vs {nextMatch.opponent}</p>
                <p className="mt-1 text-sm text-muted">
                  {formatDate(nextMatch.starts_at)} · {formatTime(nextMatch.starts_at)} · {nextMatch.venue || "Local a definir"}
                </p>
              </div>
              <Link href={`/jogos/${nextMatch.slug}`} className="btn-outline !py-2 !text-[0.68rem]">Ver jogo</Link>
            </div>
            <div className="my-5 border-y border-white/10 py-5">
              <ScoreLine match={nextMatch} large />
            </div>
            {deadlinePassed ? (
              <div>
                <p className="text-sm text-muted">
                  O prazo de confirmação terminou e a lista de convocados já está publicada.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/jogos/${nextMatch.slug}#convocados`} className="btn-primary">
                    <CheckCircle2 size={15} /> Ver lista de convocados
                  </Link>
                  <Link href={`/jogos/${nextMatch.slug}`} className="btn-outline">Página do jogo</Link>
                </div>
              </div>
            ) : (
              <div>
                <p className="mb-3 text-xs uppercase tracking-[0.16em] text-cyan">
                  Prazo: {formatDateTime(nextMatch.rsvp_deadline)}
                </p>
                <PresenceForm slug={nextMatch.slug} mode="player" current={attendance?.status ?? null} />
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  const [playersCount, postsCount, pendingRequests, nextMatch, failedOutbox, recentRequests] = await Promise.all([
    db.from("players").select("id", { count: "exact", head: true }).eq("active", true),
    db.from("posts").select("id", { count: "exact", head: true }),
    db.from("match_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
    getNextMatch(),
    db.from("notification_outbox").select("id", { count: "exact", head: true }).eq("status", "failed"),
    db.from("match_requests").select("*").order("created_at", { ascending: false }).limit(4),
  ]);

  const cards = [
    { label: "Pedidos novos", value: pendingRequests.count ?? 0, href: "/painel/pedidos", icon: Inbox },
    { label: "Jogadores ativos", value: playersCount.count ?? 0, href: "/painel/jogadores", icon: Users },
    { label: "Notícias", value: postsCount.count ?? 0, href: "/painel/noticias", icon: FileText },
    { label: "Próximo jogo", value: nextMatch ? formatDate(nextMatch.starts_at) : "—", href: "/painel/jogos", icon: CalendarDays, small: true },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="display-title text-3xl text-white">Resumo</h2>
        <p className="mt-2 text-sm text-muted">Tudo o que precisa de atenção hoje.</p>
      </div>

      {(failedOutbox.count ?? 0) > 0 && (
        <div className="flex items-start gap-3 border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">{failedOutbox.count} notificação(ões) WhatsApp não enviada(s).</p>
            <p className="mt-1 text-amber-200/75">Confirma o número do admin nas definições e as variáveis da API. Podes tentar reenviar no detalhe do pedido.</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="panel hover-lift p-5">
              <Icon size={19} className="text-cyan" />
              <p className="mt-5 text-[0.65rem] uppercase tracking-[0.16em] text-muted">{card.label}</p>
              <p className={`mt-1 font-display font-bold text-white ${card.small ? "text-lg" : "text-4xl"}`}>{card.value}</p>
            </Link>
          );
        })}
      </div>

      {nextMatch && (
        <div className="panel p-5 md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="kicker">Próximo jogo</p>
              <h3 className="mt-1 font-display text-xl uppercase text-white">FLYONE vs {nextMatch.opponent}</h3>
              <p className="mt-1 text-sm text-muted">{formatDateTime(nextMatch.starts_at)} · {nextMatch.venue || "Local a definir"}</p>
            </div>
            <Link href={`/painel/jogos/${nextMatch.id}`} className="btn-outline !py-2 !text-[0.68rem]">Gerir jogo e presenças</Link>
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl uppercase text-white">Pedidos recentes</h3>
          <Link href="/painel/pedidos" className="text-xs uppercase tracking-[0.16em] text-cyan hover:underline">Ver todos</Link>
        </div>
        <div className="mt-4 grid gap-2">
          {(recentRequests.data ?? []).length === 0 && (
            <p className="panel p-5 text-sm text-muted">Ainda não há pedidos de jogo.</p>
          )}
          {(recentRequests.data as MatchRequest[] | null)?.map((request) => (
            <Link key={request.id} href={`/painel/pedidos/${request.id}`} className="panel flex flex-wrap items-center justify-between gap-3 p-4 hover:border-cyan/40">
              <div>
                <p className="font-display text-sm font-semibold uppercase text-white">{request.team_name}</p>
                <p className="text-xs text-muted">{request.contact_name} · {request.preferred_date ? formatDateTime(request.preferred_date) : "Sem data"}</p>
              </div>
              <span className={`rounded-full border px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] ${request.status === "new" ? "border-cyan/40 text-cyan" : "border-white/15 text-muted"}`}>
                {requestStatusLabel(request.status)}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-white/10 pt-6 text-sm text-muted">
        <Bell size={15} className="mt-0.5 text-cyan" />
        As notificações de novos pedidos são enviadas em background para o WhatsApp definido em{" "}
        <Link href="/painel/definicoes" className="text-cyan hover:underline">Definições</Link>.
      </div>
    </div>
  );
}
