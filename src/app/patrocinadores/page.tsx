import type { Metadata } from "next";
import Link from "next/link";
import { Handshake, Send } from "lucide-react";

export const metadata: Metadata = {
  title: "Patrocinadores",
  description: "Apoia a FLYONE Futebol 7 e associa a tua marca à equipa.",
};

export default function SponsorsPage() {
  return (
    <section className="container-x py-14">
      <p className="kicker">Parcerias</p>
      <h1 className="display-title mt-2 text-4xl text-white md:text-6xl">Patrocinadores</h1>
      <p className="mt-4 max-w-2xl text-muted">
        A FLYONE cresce com quem acredita no desporto local. Se queres associar a tua marca à equipa, fala connosco.
      </p>

      <div className="panel mt-10 flex flex-col items-start gap-6 p-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <Handshake className="mt-1 shrink-0 text-cyan" size={30} />
          <div>
            <h2 className="font-display text-2xl uppercase text-white">Ainda sem parceiros publicados</h2>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Este espaço está reservado para os patrocinadores oficiais da FLYONE. As marcas parceiras serão apresentadas aqui com logótipo e ligação direta.
            </p>
          </div>
        </div>
        <Link href="/contacto" className="btn-primary shrink-0">
          <Send size={15} /> Quero ser parceiro
        </Link>
      </div>
    </section>
  );
}
