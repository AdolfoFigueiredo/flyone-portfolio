"use client";

import { useActionState } from "react";

import { updateOwnPlayerProfile, type ActionState } from "@/lib/content-actions";
import { mediaUrl } from "@/lib/public";
import type { Player } from "@/lib/types";

export default function SelfProfileForm({ player }: { player: Player }) {
  const [state, action, pending] = useActionState(updateOwnPlayerProfile, {} as ActionState);
  const photo = mediaUrl(player.photo);

  return (
    <form action={action} className="grid gap-5 md:grid-cols-[12rem_1fr]">
      <div>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt={player.name} className="aspect-[4/5] w-full border border-white/10 object-cover object-top" />
        ) : (
          <div className="flex aspect-[4/5] w-full items-center justify-center border border-white/10 bg-card text-sm text-muted">Sem foto</div>
        )}
      </div>
      <div className="grid gap-4">
        <div>
          <p className="font-display text-2xl font-semibold uppercase text-white">#{player.num} {player.name}</p>
          <p className="mt-1 text-sm text-muted">
            {[player.position, player.nationality, player.height_cm ? `${player.height_cm} cm` : null, player.foot].filter(Boolean).join(" · ") || "Jogador FLYONE"}
          </p>
          <p className="mt-2 text-xs text-muted">Nome, número, posição e dados de equipa são geridos pela administração.</p>
        </div>
        <label>
          <span className="field-label">Biografia</span>
          <textarea name="bio" rows={5} maxLength={3000} defaultValue={player.bio} className="field mt-2" />
        </label>
        <label>
          <span className="field-label">Nova foto de perfil</span>
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="field mt-2" />
        </label>
        {state.error && <p className="text-sm text-red-400" role="alert">{state.error}</p>}
        {state.success && <p className="text-sm text-emerald-400" role="status">{state.message}</p>}
        <div>
          <button type="submit" disabled={pending} className="btn-primary">
            {pending ? "A guardar…" : "Guardar o meu perfil"}
          </button>
        </div>
      </div>
    </form>
  );
}
