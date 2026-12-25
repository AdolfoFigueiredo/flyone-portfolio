import Link from "next/link";
import { notFound } from "next/navigation";

import ActionButton from "@/components/ActionButton";
import PlayerForm from "@/components/PlayerForm";
import { requirePageContext } from "@/lib/auth";
import { deletePlayer } from "@/lib/content-actions";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Player } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ numero: string }>;
  searchParams: Promise<{ guardado?: string }>;
};

export default async function EditPlayerPage({ params, searchParams }: Props) {
  const context = await requirePageContext(["admin", "coach"]);
  const { numero } = await params;
  const query = await searchParams;
  const db = createAdminClient();
  const { data } = await db
    .from("players")
    .select("*")
    .eq("num", Number(numero))
    .maybeSingle();
  const player = data as Player | null;
  if (!player) notFound();

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/painel/jogadores" className="text-xs uppercase tracking-wider text-cyan hover:underline">
            ← Jogadores
          </Link>
          <h2 className="display-title mt-3 text-3xl text-white">
            #{player.num} {player.name}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          {player.active && (
            <Link href={`/plantel/${player.num}`} target="_blank" className="btn-outline !py-2 !text-[0.68rem]">
              Ver no site ↗
            </Link>
          )}
          {context.profile.role === "admin" && player.active && (
            <ActionButton
              action={deletePlayer}
              label="Desativar jogador"
              hidden={{ id: player.id }}
              confirm={`Desativar ${player.name}?`}
              successLabel="Desativado."
              className="text-xs text-red-400 hover:underline"
            />
          )}
        </div>
      </div>
      {query.guardado && (
        <p className="mt-4 border border-emerald-400/25 bg-emerald-400/10 p-3 text-sm text-emerald-300">
          Jogador guardado.
        </p>
      )}
      <div className="panel mt-6 p-5 md:p-7">
        <PlayerForm player={player} />
      </div>
    </div>
  );
}
