"use client";

import { useActionState } from "react";

import { saveMatch, type ActionState } from "@/lib/content-actions";
import { mediaUrl } from "@/lib/public";
import type { Match, MatchRequest } from "@/lib/types";
import { toLuandaInput } from "@/lib/utils";

const field = "field mt-2";

type Props = {
  match?: Match;
  privateData?: { stake_notes: string; internal_notes: string } | null;
  request?: MatchRequest | null;
};

export default function MatchForm({ match, privateData, request }: Props) {
  const [state, action, pending] = useActionState(saveMatch, {} as ActionState);
  const logo = mediaUrl(match?.opponent_logo);
  const cover = mediaUrl(match?.cover_path);

  return (
    <form action={action} className="grid gap-5 md:grid-cols-2">
      {match && <input type="hidden" name="id" value={match.id} />}
      {request && <input type="hidden" name="request_id" value={request.id} />}

      {request && (
        <div className="border border-cyan/25 bg-cyan/5 p-4 text-sm text-muted md:col-span-2">
          A criar jogo a partir do pedido de <strong className="text-white">{request.team_name}</strong> ({request.contact_name}). Confirma os dados e guarda para aceitar o pedido.
        </div>
      )}

      <label>
        <span className="field-label">Tipo de jogo *</span>
        <select name="kind" defaultValue={match?.kind ?? request?.kind ?? "friendly"} className={field}>
          <option value="friendly">Amigável</option>
          <option value="bet">Aposta</option>
          <option value="championship">Campeonato</option>
        </select>
      </label>
      <label>
        <span className="field-label">Adversário *</span>
        <input name="opponent" required defaultValue={match?.opponent ?? request?.team_name ?? ""} className={field} />
      </label>
      <label>
        <span className="field-label">Data e hora (Luanda) *</span>
        <input name="starts_at" type="datetime-local" required defaultValue={toLuandaInput(match?.starts_at ?? request?.preferred_date ?? undefined)} className={field} />
        <span className="mt-1 block text-xs text-muted">O prazo de presenças fecha automaticamente 24 horas antes.</span>
      </label>
      <label>
        <span className="field-label">Estado *</span>
        <select name="status" defaultValue={match?.status ?? "scheduled"} className={field}>
          <option value="scheduled">Por jogar</option>
          <option value="live">Em curso</option>
          <option value="finished">Terminado</option>
        </select>
      </label>
      <label>
        <span className="field-label">Local</span>
        <input name="venue" defaultValue={match?.venue ?? request?.venue ?? ""} className={field} />
      </label>
      <label className="flex items-center gap-3 pt-7">
        <input name="home" type="checkbox" defaultChecked={match?.home ?? true} className="h-4 w-4 accent-cyan" />
        <span className="text-sm text-muted">Jogamos em casa</span>
      </label>

      <div className="grid grid-cols-2 gap-3 md:col-span-2">
        <label>
          <span className="field-label">Golos FLYONE</span>
          <input name="home_score" type="number" min="0" max="99" defaultValue={match?.home_score ?? ""} className={field} />
        </label>
        <label>
          <span className="field-label">Golos do adversário</span>
          <input name="away_score" type="number" min="0" max="99" defaultValue={match?.away_score ?? ""} className={field} />
        </label>
      </div>

      <label>
        <span className="field-label">Competição (campeonato)</span>
        <input name="competition" defaultValue={match?.competition ?? ""} className={field} placeholder="Liga de Futebol 7 de Luanda" />
      </label>
      <label>
        <span className="field-label">Época</span>
        <input name="season" defaultValue={match?.season ?? ""} className={field} placeholder="2026/27" />
      </label>
      <label>
        <span className="field-label">Jornada / fase</span>
        <input name="round" defaultValue={match?.round ?? ""} className={field} placeholder="Jornada 5" />
      </label>
      <label className="md:col-span-2">
        <span className="field-label">Resumo público</span>
        <textarea name="summary" rows={2} defaultValue={match?.summary ?? ""} className={field} placeholder="Uma ou duas frases que aparecem na página do jogo." />
      </label>
      <label className="md:col-span-2">
        <span className="field-label">Notas públicas</span>
        <textarea name="notes" rows={3} defaultValue={match?.notes ?? ""} className={field} placeholder="Informações sobre o local, horário de concentração, etc." />
      </label>

      <label>
        <span className="field-label">Emblema do adversário</span>
        <input name="opponent_logo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className={field} />
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="mt-2 h-16 w-16 rounded-full border border-white/10 bg-white/5 object-contain p-2" />
        )}
      </label>
      <label>
        <span className="field-label">Imagem de capa do jogo</span>
        <input name="cover" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className={field} />
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="mt-2 h-20 w-32 border border-white/10 object-cover" />
        )}
      </label>

      <div className="border border-amber-400/20 bg-amber-400/5 p-4 md:col-span-2">
        <p className="font-display text-xs uppercase tracking-[0.16em] text-amber-300">Dados privados · só admin/treinador</p>
        <div className="mt-3 grid gap-4">
          <label>
            <span className="field-label">Condições da aposta / prémio (privado)</span>
            <textarea name="stake_notes" rows={2} defaultValue={privateData?.stake_notes ?? ""} className={field} placeholder="Valor combinado, regras, pagamento. Nunca aparece no site público." />
          </label>
          <label>
            <span className="field-label">Notas internas (privado)</span>
            <textarea name="internal_notes" rows={2} defaultValue={privateData?.internal_notes ?? ""} className={field} />
          </label>
        </div>
      </div>

      {state.error && <p className="text-sm text-red-400 md:col-span-2" role="alert">{state.error}</p>}
      <div className="md:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "A guardar…" : match ? "Guardar alterações" : "Criar jogo"}
        </button>
      </div>
    </form>
  );
}
