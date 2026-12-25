"use client";

import { useActionState } from "react";
import { UserPlus } from "lucide-react";

import { saveMember, type ActionState } from "@/lib/content-actions";
import type { Player } from "@/lib/types";

const field = "field mt-2";

export default function MemberForm({ players }: { players: Pick<Player, "id" | "num" | "name">[] }) {
  const [state, action, pending] = useActionState(saveMember, {} as ActionState);

  return (
    <form action={action} className="grid gap-5 md:grid-cols-2">
      <label>
        <span className="field-label">Nome do membro *</span>
        <input name="display_name" required minLength={2} className={field} />
      </label>
      <label>
        <span className="field-label">Email de acesso *</span>
        <input name="email" type="email" required className={field} />
      </label>
      <label>
        <span className="field-label">Palavra-passe inicial *</span>
        <input name="password" type="text" required minLength={8} className={field} placeholder="Mínimo 8 caracteres" />
        <span className="mt-1 block text-xs text-muted">Entrega-a por um canal seguro. O utilizador pode continuar a usar a mesma conta em todos os perfis.</span>
      </label>
      <label>
        <span className="field-label">Perfil de jogador (opcional)</span>
        <select name="player_id" defaultValue="" className={field}>
          <option value="">Não é jogador</option>
          {players.map((player) => (
            <option key={player.id} value={player.id}>#{player.num} {player.name}</option>
          ))}
        </select>
        <span className="mt-1 block text-xs text-muted">Só um perfil de jogador por conta de jogador.</span>
      </label>
      <div className="flex flex-wrap gap-6 md:col-span-2">
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" name="role_admin" className="h-4 w-4 accent-cyan" />
          Perfil Administrador (acesso total)
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" name="role_coach" className="h-4 w-4 accent-cyan" />
          Perfil Treinador / Manager
        </label>
      </div>
      {state.error && <p className="text-sm text-red-400 md:col-span-2" role="alert">{state.error}</p>}
      {state.success && <p className="text-sm text-emerald-400 md:col-span-2" role="status">{state.message}</p>}
      <div className="md:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary">
          <UserPlus size={15} /> {pending ? "A criar conta…" : "Criar membro"}
        </button>
      </div>
    </form>
  );
}
