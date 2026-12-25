import Link from "next/link";

import MatchForm from "@/components/MatchForm";
import { requirePageContext } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { MatchRequest } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ pedido?: string }> };

export default async function NewMatchPage({ searchParams }: Props) {
  await requirePageContext(["admin", "coach"]);
  const query = await searchParams;
  let request: MatchRequest | null = null;
  if (query.pedido) {
    const db = createAdminClient();
    const { data } = await db
      .from("match_requests")
      .select("*")
      .eq("id", query.pedido)
      .maybeSingle();
    request = (data as MatchRequest | null) ?? null;
  }

  return (
    <div>
      <Link href="/painel/jogos" className="text-xs uppercase tracking-wider text-cyan hover:underline">
        ← Jogos
      </Link>
      <h2 className="display-title mt-3 text-3xl text-white">Novo jogo</h2>
      {request && (
        <p className="mt-3 border border-cyan/25 bg-cyan/5 p-3 text-sm text-muted">
          Pedido de <strong className="text-white">{request.team_name}</strong> ({request.contact_name} ·{" "}
          {request.phone}). Ao guardar o jogo, o pedido fica marcado como aceite.
        </p>
      )}
      <div className="panel mt-6 p-5 md:p-7">
        <MatchForm request={request} />
      </div>
    </div>
  );
}
