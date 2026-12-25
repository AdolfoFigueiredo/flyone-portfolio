import Image from "next/image";
import Link from "next/link";

import { Mark } from "@/components/Brand";
import { mediaUrl } from "@/lib/public";
import type { Match } from "@/lib/types";
import { formatDateShort, formatTime, kindLabel, kindTone, statusLabel } from "@/lib/utils";

function Crest({ src, label, large = false }: { src?: string | null; label: string; large?: boolean }) {
  const url = mediaUrl(src);
  return (
    <div className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/5 ${large ? "h-16 w-16" : "h-10 w-10"}`}>
      {url ? (
        <Image src={url} alt={label} fill sizes={large ? "64px" : "40px"} className="object-contain p-1.5" />
      ) : label === "FLYONE" ? (
        <Mark className={large ? "w-9" : "w-6"} />
      ) : (
        <span className="font-display text-sm font-bold text-white/70" aria-hidden="true">
          {label.slice(0, 2).toUpperCase()}
        </span>
      )}
    </div>
  );
}

export function ScoreLine({ match, large = false }: { match: Match; large?: boolean }) {
  const flyoneFirst = match.home;
  const flyoneScore = match.home_score;
  const opponentScore = match.away_score;
  const hasScore = match.status !== "scheduled" && flyoneScore !== null && opponentScore !== null;

  const team = (name: string, src: string | null | undefined, score: number | null) => (
    <div className="flex flex-1 flex-col items-center gap-2 text-center">
      <Crest src={src} label={name} large={large} />
      <span className={`font-display font-semibold uppercase tracking-wider ${large ? "text-sm md:text-base" : "text-xs"}`}>
        {name}
      </span>
      {hasScore && (
        <span className={`font-display font-bold leading-none text-white ${large ? "text-4xl md:text-5xl" : "text-2xl"}`}>
          {score}
        </span>
      )}
    </div>
  );

  return (
    <div className={`flex items-center gap-3 ${large ? "gap-5" : ""}`}>
      {flyoneFirst ? (
        <>
          {team("FLYONE", "/logo.png", flyoneScore)}
          <span className={`font-display text-xs uppercase tracking-[0.25em] text-cyan ${large ? "text-sm" : ""}`}>
            {hasScore ? "–" : "vs"}
          </span>
          {team(match.opponent, match.opponent_logo, opponentScore)}
        </>
      ) : (
        <>
          {team(match.opponent, match.opponent_logo, opponentScore)}
          <span className={`font-display text-xs uppercase tracking-[0.25em] text-cyan ${large ? "text-sm" : ""}`}>
            {hasScore ? "–" : "vs"}
          </span>
          {team("FLYONE", "/logo.png", flyoneScore)}
        </>
      )}
    </div>
  );
}

export default function MatchCard({ match }: { match: Match }) {
  const date = match.starts_at;
  return (
    <Link href={`/jogos/${match.slug}`} className="group panel hover-lift block overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-white/8 px-4 py-3">
        <span className={`rounded-full border px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.16em] ${kindTone(match.kind)}`}>
          {kindLabel(match.kind)}
        </span>
        <span className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted">
          {statusLabel(match.status)}
        </span>
      </div>
      <div className="px-4 py-6">
        <ScoreLine match={match} large />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 px-4 py-3 text-xs text-muted">
        <span>{formatDateShort(date)} · {formatTime(date)}</span>
        <span className="truncate">{match.venue || "Local a definir"}</span>
      </div>
    </Link>
  );
}
