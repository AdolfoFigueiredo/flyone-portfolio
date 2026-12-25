"use client";

import { useMemo, useState } from "react";

import PlayerCard from "@/components/PlayerCard";
import type { Player } from "@/lib/types";

export default function SquadGrid({ players }: { players: Player[] }) {
  const [query, setQuery] = useState("");
  const positions = useMemo(
    () => Array.from(new Set(players.map((p) => p.position).filter(Boolean))).sort(),
    [players],
  );
  const [position, setPosition] = useState("");

  const filtered = players.filter((player) => {
    const haystack = `${player.name} ${player.num} ${player.nationality}`.toLowerCase();
    return haystack.includes(query.toLowerCase()) && (!position || player.position === position);
  });

  return (
    <>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">Pesquisar jogador</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Pesquisar por nome ou número…"
            className="field"
          />
        </label>
        {positions.length > 0 && (
          <label>
            <span className="sr-only">Filtrar por posição</span>
            <select value={position} onChange={(event) => setPosition(event.target.value)} className="field sm:w-56">
              <option value="">Todas as posições</option>
              {positions.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {filtered.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((player) => <PlayerCard key={player.id} player={player} />)}
        </div>
      ) : (
        <div className="panel p-8 text-center text-muted">Nenhum jogador encontrado.</div>
      )}
    </>
  );
}
