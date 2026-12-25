import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Send } from "lucide-react";

import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Fala com a equipa FLYONE.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSettings();

  return (
    <section className="container-x py-14">
      <div className="max-w-3xl">
        <p className="kicker">Contacto</p>
        <h1 className="display-title mt-2 text-4xl text-white md:text-6xl">Vamos falar</h1>
        <p className="mt-4 text-muted">
          Tens uma pergunta, um convite para um jogo ou queres apoiar a equipa? Escolhe o canal que preferires.
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <a href={settings.whatsapp} target="_blank" rel="noopener noreferrer" className="panel hover-lift group p-6">
          <MessageCircle className="text-cyan" size={26} />
          <h2 className="mt-4 font-display text-xl uppercase text-white">WhatsApp</h2>
          <p className="mt-2 text-sm text-muted">Resposta mais rápida para jogos e assuntos urgentes.</p>
          <span className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.18em] text-cyan">Abrir conversa →</span>
        </a>
        {settings.contact_email && (
          <a href={`mailto:${settings.contact_email}`} className="panel hover-lift group p-6">
            <Mail className="text-cyan" size={26} />
            <h2 className="mt-4 font-display text-xl uppercase text-white">Email</h2>
            <p className="mt-2 break-words text-sm text-muted">{settings.contact_email}</p>
            <span className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.18em] text-cyan">Enviar email →</span>
          </a>
        )}
        <Link href="/pedir-jogo" className="panel hover-lift group border-cyan/30 p-6">
          <Send className="text-cyan" size={26} />
          <h2 className="mt-4 font-display text-xl uppercase text-white">Pedir jogo</h2>
          <p className="mt-2 text-sm text-muted">Envia a proposta da tua equipa com data, local e tipo de jogo.</p>
          <span className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.18em] text-cyan">Abrir formulário →</span>
        </Link>
      </div>

      <div className="panel mt-8 flex items-center gap-3 p-5 text-sm text-muted">
        <MapPin size={18} className="text-cyan" />
        {settings.address}
      </div>
    </section>
  );
}
