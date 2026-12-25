import Link from "next/link";
import { CalendarPlus, CheckCircle2, MapPin, Send, Ticket } from "lucide-react";

import CoverMedia from "@/components/CoverMedia";
import Countdown from "@/components/Countdown";
import HeroCarousel from "@/components/HeroCarousel";
import MatchCard, { ScoreLine } from "@/components/MatchCard";
import NewsCard from "@/components/NewsCard";
import PlayerCard from "@/components/PlayerCard";
import {
  getAlbums,
  getFeaturedPosts,
  getNextMatch,
  getPlayers,
  getPosts,
  getResults,
  getSettings,
  isDeadlinePassed,
} from "@/lib/data";
import { formatDateShort, formatTime, kindLabel, kindTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, players, nextMatch, results, featured, latest, albums] = await Promise.all([
    getSettings(),
    getPlayers(),
    getNextMatch(),
    getResults(3),
    getFeaturedPosts(4),
    getPosts(4),
    getAlbums(3),
  ]);

  const deadlinePassed = nextMatch ? isDeadlinePassed(nextMatch) : false;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsTeam",
    name: settings.club_name,
    sport: "Futebol 7",
    description: settings.about_text,
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://flyonefc.vercel.app",
    logo: "/logo.png",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {featured.length > 0 ? (
        <HeroCarousel posts={featured} />
      ) : (
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="hero-grid absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="container-x relative py-24 text-center md:py-32">
            <p className="kicker">{settings.club_tagline}</p>
            <h1 className="display-title mx-auto mt-4 max-w-4xl text-5xl text-white md:text-8xl">
              FLY<span className="text-cyan">ONE</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted">{settings.hero_text}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/plantel" className="btn-primary">Ver plantel</Link>
              <Link href="/pedir-jogo" className="btn-outline">Pedir jogo</Link>
            </div>
          </div>
        </section>
      )}

      {/* Próximo jogo */}
      <section className="relative z-10 -mt-6 pb-6" aria-labelledby="proximo-jogo">
        <div className="container-x">
          {nextMatch ? (
            <div className="panel relative overflow-hidden border-white/15 shadow-2xl shadow-black/40">
              <div className="absolute inset-0 opacity-20">
                <CoverMedia src={nextMatch.cover_path} alt="" className="h-full w-full" markClassName="w-64 opacity-20" />
              </div>
              <div className="relative grid gap-6 p-6 md:grid-cols-[1fr_auto_1.15fr] md:items-center md:p-8">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-cyan px-2.5 py-1 font-display text-[0.65rem] font-bold uppercase tracking-[0.2em] text-[#021024]">
                      Próximo jogo
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.16em] ${kindTone(nextMatch.kind)}`}>
                      {kindLabel(nextMatch.kind)}
                    </span>
                  </div>
                  <p className="mt-4 font-display text-2xl font-semibold uppercase leading-tight text-white">
                    {formatDateShort(nextMatch.starts_at)}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {formatTime(nextMatch.starts_at)}
                    {nextMatch.competition && ` · ${nextMatch.competition}`}
                  </p>
                  <p className="mt-2 flex items-start gap-2 text-sm text-white/70">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-cyan" />
                    {nextMatch.venue || "Local a definir"}
                  </p>
                </div>

                <div className="min-w-[220px] border-y border-white/10 py-5 md:border-x md:border-y-0 md:px-8 md:py-2">
                  <ScoreLine match={nextMatch} large />
                </div>

                <div className="md:pl-2">
                  <Countdown startsAt={nextMatch.starts_at} />
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link href={`/jogos/${nextMatch.slug}`} className="btn-primary !px-4 !py-2.5 !text-[0.68rem]">
                      <Ticket size={14} /> Detalhes do jogo
                    </Link>
                    {deadlinePassed ? (
                      <Link href={`/jogos/${nextMatch.slug}#convocados`} className="btn-outline !px-4 !py-2.5 !text-[0.68rem]">
                        <CheckCircle2 size={14} /> Convocados
                      </Link>
                    ) : (
                      <Link href={`/jogos/${nextMatch.slug}/confirmar`} className="btn-outline !px-4 !py-2.5 !text-[0.68rem]">
                        <CheckCircle2 size={14} /> Confirmar presença
                      </Link>
                    )}
                    <a href={`/api/jogos/${nextMatch.slug}/ics`} className="btn-outline !px-4 !py-2.5 !text-[0.68rem]">
                      <CalendarPlus size={14} /> Agenda
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="panel p-8 text-center text-muted">
              Próximo jogo por anunciar. <Link href="/jogos" className="text-cyan hover:underline">Ver calendário</Link>
            </div>
          )}
        </div>
      </section>

      {/* Últimas notícias */}
      {latest.length > 0 && (
        <section className="container-x py-16" aria-labelledby="ultimas-noticias">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker">Editorial</p>
              <h2 id="ultimas-noticias" className="display-title mt-2 text-3xl text-white md:text-5xl">
                Últimas notícias
              </h2>
            </div>
            <Link href="/noticias" className="btn-outline !py-2.5">Ver todas</Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {latest.slice(0, 4).map((post) => (
              <NewsCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* Resultados */}
      {results.length > 0 && (
        <section className="border-y border-white/10 bg-bg2/60 py-16" aria-labelledby="ultimos-resultados">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="kicker">Em campo</p>
                <h2 id="ultimos-resultados" className="display-title mt-2 text-3xl text-white md:text-5xl">
                  Últimos resultados
                </h2>
              </div>
              <Link href="/jogos?estado=resultados" className="btn-outline !py-2.5">Todos os resultados</Link>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {results.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Plantel */}
      {players.length > 0 && (
        <section className="container-x py-16" aria-labelledby="plantel-destaque">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker">A equipa</p>
              <h2 id="plantel-destaque" className="display-title mt-2 text-3xl text-white md:text-5xl">
                Plantel
              </h2>
            </div>
            <Link href="/plantel" className="btn-outline !py-2.5">
              Ver os {players.length} jogadores
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {players.slice(0, 4).map((player) => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
        </section>
      )}

      {/* Galeria */}
      {albums.length > 0 && (
        <section className="border-y border-white/10 bg-bg2/40 py-16" aria-labelledby="galeria-destaque">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="kicker">Momentos</p>
                <h2 id="galeria-destaque" className="display-title mt-2 text-3xl text-white md:text-5xl">
                  Galeria
                </h2>
              </div>
              <Link href="/galeria" className="btn-outline !py-2.5">Ver galeria</Link>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {albums.map((album) => (
                <Link key={album.id} href={`/galeria/${album.slug}`} className="group panel hover-lift overflow-hidden">
                  <CoverMedia src={album.cover_path} alt={album.title} className="aspect-[4/3]" />
                  <div className="p-5">
                    <h3 className="font-display text-xl uppercase text-white">{album.title}</h3>
                    {album.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{album.description}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="container-x py-16">
        <div className="relative overflow-hidden border border-cyan/25 bg-gradient-to-r from-[#08214d] via-[#0a1d3d] to-[#041025] px-6 py-10 md:px-12 md:py-14">
          <div className="hero-grid absolute inset-0 opacity-50" aria-hidden="true" />
          <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="kicker">Desafio aberto</p>
              <h2 className="display-title mt-2 text-3xl text-white md:text-5xl">
                Queres jogar contra a FLYONE?
              </h2>
              <p className="mt-4 text-muted">
                Amigável, aposta ou campeonato — envia a tua proposta e a equipa entra em contacto.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/pedir-jogo" className="btn-primary">
                <Send size={15} /> Pedir jogo
              </Link>
              <a href={settings.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-outline">
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
