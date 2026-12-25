"use client";

import { useActionState } from "react";
import { Check, X } from "lucide-react";

import { confirmPresence, type ActionState } from "@/lib/actions";

const initialState: ActionState = {};

type Props = {
  slug: string;
  mode: "player" | "guest";
  current?: "in" | "out" | null;
};

export default function PresenceForm({ slug, mode, current }: Props) {
  const [state, action, pending] = useActionState(confirmPresence, initialState);

  if (mode === "player") {
    return (
      <div>
        {current && (
          <p className="mb-4 text-sm text-muted">
            Estado atual: <strong className="text-cyan">{current === "in" ? "Presença confirmada" : "Não vou"}</strong>
          </p>
        )}
        <p className="mb-4 text-sm text-muted">Confirma a tua disponibilidade até ao prazo. A lista é publicada automaticamente.</p>
        <form action={action} className="grid gap-4">
          <input type="hidden" name="match_slug" value={slug} />
          <input type="hidden" name="mode" value="player" />
          <label className="block max-w-md">
            <span className="field-label">Nota para a equipa técnica (opcional)</span>
            <input name="note" className="field mt-2" placeholder="Ex.: chego 15 minutos mais tarde" />
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="submit" name="response" value="in" disabled={pending} className="btn-primary">
              <Check size={16} /> {pending ? "A guardar…" : "Vou estar presente"}
            </button>
            <button type="submit" name="response" value="out" disabled={pending} className="btn-outline">
              <X size={16} /> Não vou poder
            </button>
          </div>
        </form>
        {state.error && <p className="mt-4 text-sm text-red-400" role="alert">{state.error}</p>}
        {state.success && <p className="mt-4 text-sm text-emerald-400" role="status">{state.message}</p>}
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-muted">
        Não tens perfil de jogador? Podes confirmar a tua presença como visitante. A equipa técnica valida estas confirmações antes de entrarem na lista oficial.
      </p>
      <form action={action} className="mt-6 grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="match_slug" value={slug} />
        <input type="hidden" name="mode" value="guest" />
        <div className="hidden" aria-hidden="true">
          <label>Website <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
        <label>
          <span className="field-label">Nome completo *</span>
          <input name="guest_name" required minLength={2} maxLength={100} className="field mt-2" />
        </label>
        <label>
          <span className="field-label">Telefone / WhatsApp *</span>
          <input name="guest_phone" required minLength={6} maxLength={30} className="field mt-2" placeholder="+244 9xx xxx xxx" />
        </label>
        <label className="sm:col-span-2">
          <span className="field-label">Nota (opcional)</span>
          <textarea name="note" rows={2} maxLength={300} className="field mt-2" placeholder="Posição, disponibilidade ou outra informação" />
        </label>
        <div className="sm:col-span-2">
          <button type="submit" disabled={pending} className="btn-primary">
            <Check size={16} /> {pending ? "A registar…" : "Confirmar presença"}
          </button>
        </div>
      </form>
      {state.error && <p className="mt-4 text-sm text-red-400" role="alert">{state.error}</p>}
      {state.success && <p className="mt-4 text-sm text-emerald-400" role="status">{state.message}</p>}
      <p className="mt-5 text-xs text-muted">
        És jogador do plantel?{" "}
        <a href="/entrar?next=/painel" className="text-cyan hover:underline">Entra na tua conta</a>{" "}
        para confirmares diretamente na lista oficial.
      </p>
    </div>
  );
}
