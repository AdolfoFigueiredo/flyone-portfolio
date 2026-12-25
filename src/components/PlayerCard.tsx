import Image from "next/image";
import Link from "next/link";

import { Mark } from "@/components/Brand";
import { mediaUrl } from "@/lib/public";
import type { Player } from "@/lib/types";

export function PlayerPhoto({ player, className = "" }: { player: Player; className?: string }) {
  const url = mediaUrl(player.photo);
  return (
    <div className={`relative aspect-[4/5] overflow-hidden bg-gradient-to-b from-[#123a9a] to-card ${className}`}>
      {url ? (
        <Image src={url} alt={player.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
      ) : (
        <div className="flex h-full items-center justify-center">
          <Mark className="w-3/5 opacity-25" />
        </div>
      )}
      <span className="pointer-events-none absolute right-2 top-2 font-display text-4xl font-bold leading-none text-white/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] md:text-5xl">
        {player.num}
      </span>
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#020712] to-transparent" />
    </div>
  );
}

export default function PlayerCard({ player }: { player: Player }) {
  return (
    <Link
      href={`/plantel/${player.num}`}
      className="group panel hover-lift overflow-hidden"
    >
      <PlayerPhoto player={player} />
      <div className="relative -mt-6 px-4 pb-5 pt-2">
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-cyan">
          {player.position || "Jogador"}
        </p>
        <h3 className="mt-1 truncate font-display text-lg font-semibold uppercase text-white">
          {player.name}
        </h3>
      </div>
    </Link>
  );
}
