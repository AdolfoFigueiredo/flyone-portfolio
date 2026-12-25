"use client";

import { useActionState } from "react";
import { CheckCircle2, Send } from "lucide-react";

import { submitMatchRequest, type ActionState } from "@/lib/actions";

const initialState: ActionState = {};

export default function RequestForm() {
  const [state, action, pending] = useActionState(submitMatchRequest, initialState);

  if (state.success) {
    return (
      <div className="panel p-8 text-center md:p-12">
        <CheckCircle2 className="mx-auto text-cyan" size={44} />
        <h2 className="display-title mt-5 text-2xl text-white md:text-3xl">Pedido enviado</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          Obrigado. A equipa da FLYONE recebeu a tua proposta e entra em contacto pelos dados indicados.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="panel grid gap-5 p-6 md:grid-cols-2 md:p-8">
      <div className="hidden" aria-hidden="true">
        <label>Website <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <label>
        <span className="field-label">Nome da equipa *</span>
        <input name="team_name" required minLength={2} maxLength={90} className="field mt-2" />
      </label>
      <label>
        <span className="field-label">Responsável *</span>
        <input name="contact_name" required minLength={2} maxLength={90} className="field mt-2" />
      </label>
      <label>
        <span className="field-label">Telefone / WhatsApp *</span>
        <input name="phone" required minLength={6} maxLength={30} className="field mt-2" placeholder="+244 9xx xxx xxx" />
      </label>
      <label>
        <span className="field-label">Email (opcional)</span>
        <input name="email" type="email" maxLength={120} className="field mt-2" />
      </label>
      <label>
        <span className="field-label">Data e hora pretendidas *</span>
        <input name="preferred_date" type="datetime-local" required className="field mt-2" />
      </label>
      <label>
        <span className="field-label">Data alternativa (opcional)</span>
        <input name="alternative_date" type="datetime-local" className="field mt-2" />
      </label>
      <label>
        <span className="field-label">Tipo de jogo *</span>
        <select name="kind" defaultValue="friendly" className="field mt-2">
          <option value="friendly">Amigável</option>
          <option value="bet">Aposta</option>
          <option value="championship">Campeonato</option>
        </select>
      </label>
      <label>
        <span className="field-label">Local</span>
        <input name="venue" maxLength={120} className="field mt-2" placeholder="Campo, pavilhão ou cidade" />
      </label>
      <label>
        <span className="field-label">Cidade</span>
        <input name="city" maxLength={80} className="field mt-2" placeholder="Luanda" />
      </label>
      <label>
        <span className="field-label">Anexo (opcional)</span>
        <input name="attachment" type="file" accept="image/jpeg,image/png,image/webp,image/avif,application/pdf" className="field mt-2" />
        <span className="mt-1 block text-[0.7rem] text-muted">Escudo, foto da equipa ou documento. Imagem ou PDF, até 5 MB. Não fica visível no site.</span>
      </label>
      <label className="md:col-span-2">
        <span className="field-label">Mensagem</span>
        <textarea name="message" rows={4} maxLength={1500} className="field mt-2" placeholder="Conta-nos um pouco sobre a equipa e o que pretendem." />
      </label>
      <label className="flex items-start gap-3 text-sm text-muted md:col-span-2">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-cyan" />
        <span>
          Autorizo que a FLYONE use estes dados apenas para responder a este pedido. O pedido e o anexo não são públicos.
        </span>
      </label>

      {state.error && <p className="text-sm text-red-400 md:col-span-2" role="alert">{state.error}</p>}

      <div className="md:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary w-full md:w-auto">
          <Send size={15} /> {pending ? "A enviar…" : "Enviar pedido"}
        </button>
      </div>
    </form>
  );
}
