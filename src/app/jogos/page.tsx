import type { Metadata } from "next";
import Link from "next/link";

import MatchCard from "@/components/MatchCard";
import { getMatches } from "@/lib/data";
import type { MatchKind } from "@/lib/types";

export const metadata: Metadata = {
  title: "Jogos",
  description: "Calendário, próximos jogos e resultados da FLYONE Futebol 7.",
};

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ tipo?: string; estado?: string }>;
};

const kinds: { value: MatchKind | ""; label: string }[] = [
  { value: "", label: "Todos" },
  { value: "friendly", label: "Amigáveis" },
  { value: "bet", label: "Apostas" },
  { value: "championship", label: "Campeonatos" },
];

const states = [
  { value: "", label: "Todos" },
  { value: "upcoming", label: "Próximos" },
  { value: "results", label: "Resultados" },
] as const;

function paramsHref(kind: string, state: string) {
  const search = new URLSearchParams();
  if (kind) search.set("tipo", kind);
  if (state) search.set("estado", state);
  const query = search.toString();
  return query ? `/jogos?${query}` : "/jogos";
}

export default async function MatchesPage({ searchParams }: Props) {
  const query = await searchParams;
  const state = states.some((item) => item.value === query.estado)
    ? (query.estado as "upcoming" | "results" | "")
    : "";
  const kind: MatchKind | "" = ["friendly", "bet", "championship"].includes(query.tipo ?? "")
    ? (query.tipo as MatchKind)
    : "";

  const matches = await getMatches({ kind, state: state || undefined });

  return (
    <section className="container-x py-14">
      <p className="kicker">Calendário</p>
      <h1 className="display-title mt-2 text-4xl text-white md:text-6xl">Jogos e resultados</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Amigáveis, apostas e campeonatos. Acompanha o percurso da FLYONE dentro das quatro linhas.
      </p>

      <div className="mt-8 flex flex-col gap-4 border-y border-white/10 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" aria-label="Filtrar por tipo de jogo">
          {kinds.map((item) => {
            const active = item.value === kind;
            return (
              <Link
                key={item.value}
                href={paramsHref(item.value, state)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                  active ? "border-cyan bg-cyan text-[#021024]" : "border-white/15 text-white/70 hover:border-cyan hover:text-cyan"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Filtrar por estado">
          {states.map((item) => {
            const active = item.value === state;
            return (
              <Link
                key={item.value}
                href={paramsHref(kind, item.value)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                  active ? "border-cyan bg-cyan text-[#021024]" : "border-white/15 text-white/70 hover:border-cyan hover:text-cyan"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {matches.length === 0 ? (
        <div className="panel mt-8 p-10 text-center text-muted">Ainda não há jogos registados com estes filtros.</div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}

      <div className="mt-12 flex flex-col items-center justify-between gap-4 border border-cyan/20 bg-cyan/5 p-6 text-center sm:flex-row sm:text-left">
        <p className="text-sm text-muted">Queres marcar um jogo contra a FLYONE? Envia o pedido online.</p>
        <Link href="/pedir-jogo" className="btn-primary shrink-0">Pedir jogo</Link>
      </div>
    </section>
  );
}
