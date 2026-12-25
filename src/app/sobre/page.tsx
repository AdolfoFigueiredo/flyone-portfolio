import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { getSettings, getPlayers, getResults } from "@/lib/data";

export const metadata: Metadata = {
  title: "Sobre",
  description: "Conhece a história e os valores da FLYONE.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [settings, players, results] = await Promise.all([
    getSettings(),
    getPlayers(),
    getResults(),
  ]);
  const wins = results.filter(
    (match) =>
      match.home_score !== null &&
      match.away_score !== null &&
      match.home_score > match.away_score,
  ).length;

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="hero-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="container-x relative py-16 text-center md:py-24">
          <p className="kicker">A nossa identidade</p>
          <h1 className="display-title mt-3 text-5xl text-white md:text-7xl">Somos a <span className="text-cyan">{settings.club_name}</span></h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">{settings.hero_text}</p>
        </div>
      </section>

      <section className="container-x grid items-center gap-10 py-16 md:grid-cols-2">
        <div className="panel relative aspect-[4/3] overflow-hidden">
          <Image src="/logo.png" alt="Logótipo FLYONE" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain p-10" />
        </div>
        <div>
          <p className="kicker">História</p>
          <h2 className="display-title mt-2 text-3xl text-white md:text-5xl">Feita para voar</h2>
          <p className="mt-5 leading-relaxed text-muted">{settings.about_text}</p>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-muted">{settings.history_text}</p>
          <Link href="/pedir-jogo" className="btn-primary mt-7">Desafiar a FLYONE</Link>
        </div>
      </section>

      <section className="border-y border-white/10 bg-bg2/60 py-14">
        <div className="container-x grid gap-5 sm:grid-cols-3">
          {[
            [String(players.length), "Jogadores no plantel"],
            [String(results.length), "Jogos disputados"],
            [String(wins), "Vitórias registadas"],
          ].map(([value, label]) => (
            <div key={label} className="panel p-6 text-center">
              <p className="font-display text-5xl font-bold text-cyan">{value}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.18em] text-muted">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-16">
        <p className="kicker">Valores</p>
        <h2 className="display-title mt-2 text-3xl text-white md:text-5xl">O que nos move</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ["Velocidade", "No jogo e na forma como encaramos cada desafio."],
            ["União", "Uma equipa que joga junta e cresce junta."],
            ["Ambição", "Competir em todas as frentes, sem baixar a cabeça."],
          ].map(([title, description], index) => (
            <div key={title} className="panel p-6">
              <p className="font-display text-4xl font-bold text-white/15">0{index + 1}</p>
              <h3 className="mt-3 font-display text-xl uppercase text-white">{title}</h3>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-cyan">{settings.club_tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
