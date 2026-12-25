"use client";

import { useActionState } from "react";

import { staffSetAttendance, type ActionState } from "@/lib/actions";
import type { Player } from "@/lib/types";

export default function AttendanceForm({
  matchId,
  players,
}: {
  matchId: string;
  players: Pick<Player, "id" | "num" | "name">[];
}) {
  const [state, action, pending] = useActionState(staffSetAttendance, {} as ActionState);

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-[1fr_10rem_auto] sm:items-end">
      <input type="hidden" name="match_id" value={matchId} />
      <label>
        <span className="field-label">Adicionar / atualizar jogador</span>
        <select name="player_id" required defaultValue="" className="field mt-2">
          <option value="" disabled>Escolher jogador…</option>
          {players.map((player) => (
            <option key={player.id} value={player.id}>#{player.num} {player.name}</option>
          ))}
        </select>
      </label>
      <label>
        <span className="field-label">Estado</span>
        <select name="status" defaultValue="in" className="field mt-2">
          <option value="in">Convocado</option>
          <option value="out">Não disponível</option>
        </select>
      </label>
      <button type="submit" disabled={pending} className="btn-outline">
        {pending ? "A guardar…" : "Aplicar"}
      </button>
      {state.error && <p className="text-sm text-red-400 sm:col-span-3" role="alert">{state.error}</p>}
      {state.success && <p className="text-sm text-emerald-400 sm:col-span-3" role="status">{state.message}</p>}
    </form>
  );
}
