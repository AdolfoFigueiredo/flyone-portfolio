import type { Metadata } from "next";
import Link from "next/link";

import LoginForm from "@/components/LoginForm";
import { Mark, Wordmark } from "@/components/Brand";

export const metadata: Metadata = {
  title: "Entrar",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const next =
    params.next && params.next.startsWith("/") && !params.next.startsWith("//")
      ? params.next
      : "/painel";

  return (
    <section className="container-x flex min-h-[72vh] max-w-md items-center py-16">
      <div className="panel w-full p-8">
        <div className="flex items-center gap-3">
          <Mark className="h-10 w-12" />
          <div>
            <p className="kicker">Área reservada</p>
            <Wordmark compact />
          </div>
        </div>
        <h1 className="display-title mt-5 text-3xl text-white">Entrar no painel</h1>
        <p className="mt-2 text-sm text-muted">Admin, treinador ou jogador — usa a mesma conta e alterna entre os teus perfis.</p>
        <LoginForm next={next} />
        <p className="mt-6 text-center text-sm text-muted">
          <Link href="/" className="text-cyan hover:underline">← Voltar ao site</Link>
        </p>
      </div>
    </section>
  );
}
