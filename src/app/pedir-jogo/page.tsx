import type { Metadata } from "next";
import { CalendarCheck, Lock, MessageCircle } from "lucide-react";

import RequestForm from "@/components/RequestForm";

export const metadata: Metadata = {
  title: "Pedir jogo",
  description: "Desafia a FLYONE para um amigável, aposta ou campeonato.",
};

export default function RequestMatchPage() {
  return (
    <section className="container-x py-14">
      <div className="max-w-3xl">
        <p className="kicker">Desafio aberto</p>
        <h1 className="display-title mt-2 text-4xl text-white md:text-6xl">Pedir jogo</h1>
        <p className="mt-4 text-muted">
          Preenche os dados da tua equipa e propõe uma data. O pedido chega em privado à administração da FLYONE, que aceita ou recusa internamente.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_18rem]">
        <RequestForm />
        <aside className="space-y-4">
          <div className="panel p-5">
            <CalendarCheck className="text-cyan" size={22} />
            <h2 className="mt-3 font-display text-lg uppercase text-white">O que acontece depois</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              A administração recebe uma notificação no WhatsApp com o resumo do pedido e entra em contacto pelos dados que indicaste.
            </p>
          </div>
          <div className="panel p-5">
            <Lock className="text-cyan" size={22} />
            <h2 className="mt-3 font-display text-lg uppercase text-white">Pedido privado</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              O pedido, o anexo e a decisão nunca aparecem no site. Não existe página pública de acompanhamento.
            </p>
          </div>
          <div className="panel p-5">
            <MessageCircle className="text-cyan" size={22} />
            <h2 className="mt-3 font-display text-lg uppercase text-white">Prefere falar primeiro?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Usa o WhatsApp oficial da equipa na página de contacto.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
