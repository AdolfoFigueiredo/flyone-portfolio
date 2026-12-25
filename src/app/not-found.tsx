import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-24 text-center">
      <p className="font-display text-6xl text-cyan">404</p>
      <h1 className="mt-4 font-display text-3xl">Página não encontrada</h1>
      <p className="mt-3 text-muted">O endereço que procuras não existe.</p>
      <Link href="/" className="mt-8 inline-block rounded border border-blue px-6 py-3 font-display text-sm uppercase tracking-wider hover:bg-blue/10">
        Voltar ao início
      </Link>
    </section>
  );
}
