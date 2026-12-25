import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarPlus, CheckCircle2, MapPin, Trophy } from "lucide-react";

import CoverMedia from "@/components/CoverMedia";
import { ScoreLine } from "@/components/MatchCard";
import NewsCard from "@/components/NewsCard";
import { googleCalendarUrl, outlookCalendarUrl } from "@/lib/calendar";
import {
  getMatchBySlug,
  getPosts,
  getPublicSquad,
  getSettings,
  isDeadlinePassed,
  isMatchUpcoming,
} from "@/lib/data";
import {
  formatDate,
  formatDateTime,
  formatTime,
  kindLabel,
  kindTone,
  statusLabel,
} from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const match = await getMatchBySlug(slug);
  if (!match) return { title: "Jogo não encontrado" };
  return {
    title: `${match.home ? "FLYONE" : match.opponent} vs ${match.home ? match.opponent : "FLYONE"}`,
    description: match.summary || `Jogo da FLYONE contra ${match.opponent}.`,
  };
}

export default async function MatchPage({ params }: Props) {
  const { slug } = await params;
  const match = await getMatchBySlug(slug);
  if (!match) notFound();

  const [settings, allPosts] = await Promise.all([getSettings(), getPosts(30)]);
  const deadlinePassed = isDeadlinePassed(match);
  const squad = deadlinePassed ? await getPublicSquad(match) : [];
  const related = allPosts.filter((post) => post.match_id === match.id).slice(0, 3);
  const upcoming = isMatchUpcoming(match);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `FLYONE vs ${match.opponent}`,
    startDate: match.starts_at,
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "Place", name: match.venue || "Local a definir", address: match.venue || "Angola" },
    homeTeam: { "@type": "SportsTeam", name: match.home ? "FLYONE" : match.opponent },
    awayTeam: { "@type": "SportsTeam", name: match.home ? match.opponent : "FLYONE" },
    organizer: { "@type": "Organization", name: "FLYONE", url: process.env.NEXT_PUBLIC_SITE_URL },
  };

  return (
    <article className="pb-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="relative overflow-hidden border-b border-white/10">
        {match.cover_path ? (
          <>
            <CoverMedia src={match.cover_path} alt="" className="absolute inset-0 h-full w-full opacity-35" sizes="100vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/80 to-bg/40" />
          </>
        ) : (
          <div className="hero-grid absolute inset-0 opacity-50" aria-hidden="true" />
        )}
        <div className="container-x relative py-10 md:py-14">
          <Link href="/jogos" className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan hover:underline">
            ← Todos os jogos
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-2.5 py-0.5 text-[0.64rem] font-semibold uppercase tracking-[0.16em] ${kindTone(match.kind)}`}>
              {kindLabel(match.kind)}
            </span>
            <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-white/70">
              {statusLabel(match.status)}
            </span>
            {match.competition && (
              <span className="flex items-center gap-1.5 text-xs text-muted">
                <Trophy size={13} className="text-cyan" /> {match.competition}
                {match.season ? ` · ${match.season}` : ""}
                {match.round ? ` · ${match.round}` : ""}
              </span>
            )}
          </div>
          <div className="panel mt-6 px-5 py-8 md:px-10">
            <ScoreLine match={match} large />
            <div className="mt-7 grid gap-3 border-t border-white/10 pt-6 text-sm text-muted md:grid-cols-3">
              <p className="text-center md:text-left"><strong className="block font-display text-xs uppercase tracking-[0.16em] text-white">{formatDate(match.starts_at)}</strong>{formatTime(match.starts_at)} (Luanda)</p>
              <p className="flex items-center justify-center gap-2 text-center md:justify-center"><MapPin size={15} className="text-cyan" /> {match.venue || "Local a definir"}</p>
              <p className="text-center md:text-right">{match.summary || "Jogo da FLYONE Futebol 7."}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          {(match.notes || match.summary) && (
            <section className="panel p-6 md:p-8">
              <p className="kicker">Antevisão</p>
              <h2 className="display-title mt-2 text-2xl text-white md:text-3xl">Antes do apito</h2>
              {match.summary && <p className="mt-4 text-muted">{match.summary}</p>}
              {match.notes && <p className="mt-4 whitespace-pre-line text-muted">{match.notes}</p>}
            </section>
          )}

          {deadlinePassed && (
            <section id="convocados" className="panel scroll-mt-28 p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="kicker">Lista oficial</p>
                  <h2 className="display-title mt-2 text-2xl text-white md:text-3xl">Convocados</h2>
                </div>
                <span className="text-xs uppercase tracking-[0.16em] text-muted">
                  Publicada automaticamente
                </span>
              </div>
              {squad.length > 0 ? (
                <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                  {squad.map((player) => (
                    <li key={player.id} className="flex items-center gap-4 border border-white/10 bg-black/15 px-4 py-3">
                      <span className="font-display text-2xl font-bold leading-none text-cyan">{player.num}</span>
                      <p className="font-display text-sm font-semibold uppercase text-white">{player.name}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-sm text-muted">Ainda não existem confirmações válidas para este jogo.</p>
              )}
              <p className="mt-5 text-xs text-muted">A lista mostra apenas nome e número dos jogadores do plantel confirmados.</p>
            </section>
          )}

          {related.length > 0 && (
            <section>
              <p className="kicker">Relacionado</p>
              <h2 className="display-title mt-2 text-2xl text-white">Notícias do jogo</h2>
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {related.map((post) => <NewsCard key={post.id} post={post} />)}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-5">
          {upcoming && (
            <div className="panel p-5">
              <p className="kicker">Presenças</p>
              <h2 className="mt-2 font-display text-xl uppercase text-white">
                {deadlinePassed ? "Prazo terminado" : "Confirmar presença"}
              </h2>
              <p className="mt-2 text-sm text-muted">
                {deadlinePassed
                  ? "A lista de convocados já foi fechada automaticamente. A equipa técnica pode fazer ajustes pontuais."
                  : `Confirmações abertas até ${formatDateTime(match.rsvp_deadline)}.`}
              </p>
              {deadlinePassed ? (
                <a href="#convocados" className="btn-outline mt-4 w-full">
                  <CheckCircle2 size={15} /> Ver convocados
                </a>
              ) : (
                <Link href={`/jogos/${match.slug}/confirmar`} className="btn-primary mt-4 w-full">
                  <CheckCircle2 size={15} /> Confirmar presença
                </Link>
              )}
            </div>
          )}

          <div className="panel p-5">
            <p className="kicker">Agenda</p>
            <h2 className="mt-2 font-display text-xl uppercase text-white">Adicionar ao calendário</h2>
            <div className="mt-4 grid gap-2">
              <a href={googleCalendarUrl(match, settings.club_name)} target="_blank" rel="noopener noreferrer" className="btn-outline w-full">
                Google Calendar
              </a>
              <a href={outlookCalendarUrl(match, settings.club_name)} target="_blank" rel="noopener noreferrer" className="btn-outline w-full">
                Outlook
              </a>
              <a href={`/api/jogos/${match.slug}/ics`} className="btn-outline w-full">
                <CalendarPlus size={15} /> Descarregar .ics
              </a>
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
