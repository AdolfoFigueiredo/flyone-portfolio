import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Mark } from "@/components/Brand";
import { PlayerPhoto } from "@/components/PlayerCard";
import { getPlayer, getPlayers } from "@/lib/data";
import { mediaUrl } from "@/lib/public";
import { formatDateNumeric } from "@/lib/utils";

type Props = { params: Promise<{ numero: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { numero } = await params;
  const player = await getPlayer(Number(numero));
  if (!player) return { title: "Jogador não encontrado" };
  return {
    title: `#${player.num} ${player.name}`,
    description: player.bio || `Perfil de ${player.name} na FLYONE.`,
  };
}

export default async function PlayerPage({ params }: Props) {
  const { numero } = await params;
  const player = await getPlayer(Number(numero));
  if (!player) notFound();

  const players = await getPlayers();
  const index = players.findIndex((item) => item.id === player.id);
  const previous = players[(index - 1 + players.length) % players.length];
  const next = players[(index + 1) % players.length];
  const gallery = player.gallery
    .map((path) => mediaUrl(path))
    .filter((url): url is string => Boolean(url));
  const stats = [
    ["Posição", player.position || "—"],
    ["Idade", player.age ? `${player.age} anos` : "—"],
    ["Pé", player.foot || "—"],
    ["Altura", player.height_cm ? `${player.height_cm} cm` : "—"],
  ];

  return (
    <section className="container-x py-12">
      <Link href="/plantel" className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan hover:underline">
        ← Plantel
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,360px)_1fr]">
        <div>
          <div className="group panel overflow-hidden">
            <PlayerPhoto player={player} />
          </div>
          <p className="mt-3 text-center text-xs uppercase tracking-[0.18em] text-muted">
            Na FLYONE desde {formatDateNumeric(player.created_at)}
          </p>
        </div>

        <div>
          <p className="kicker">#{player.num} · {player.position || "Jogador"}</p>
          <h1 className="display-title mt-2 text-4xl text-white md:text-6xl">{player.name}</h1>
          {player.nationality && <p className="mt-3 text-sm text-muted">{player.nationality}</p>}

          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map(([label, value]) => (
              <div key={label} className="panel p-4">
                <dt className="text-[0.62rem] uppercase tracking-[0.18em] text-muted">{label}</dt>
                <dd className="mt-1 font-display text-lg font-semibold uppercase text-cyan">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 border-l-2 border-cyan/50 pl-5">
            <p className="whitespace-pre-line leading-relaxed text-muted">
              {player.bio || "Perfil em atualização."}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/pedir-jogo" className="btn-outline">Pedir jogo</Link>
            <Link href="/jogos" className="btn-outline">Ver calendário</Link>
          </div>

          {gallery.length > 0 && (
            <div className="mt-10">
              <p className="kicker">Galeria</p>
              <h2 className="mt-2 font-display text-2xl uppercase text-white">Momentos</h2>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {gallery.map((url, photoIndex) => (
                  <div key={url} className="relative aspect-square overflow-hidden border border-white/10 bg-card">
                    <Image src={url} alt={`${player.name} — foto ${photoIndex + 1}`} fill sizes="(max-width: 768px) 33vw, 160px" className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {players.length > 1 && (
        <nav aria-label="Outros jogadores" className="mt-14 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 text-sm text-muted">
          {previous && <Link href={`/plantel/${previous.num}`} className="hover:text-cyan">← #{previous.num} {previous.name}</Link>}
          {next && <Link href={`/plantel/${next.num}`} className="hover:text-cyan">#{next.num} {next.name} →</Link>}
        </nav>
      )}
      <Mark className="mx-auto mt-12 w-16 opacity-15" />
    </section>
  );
}
