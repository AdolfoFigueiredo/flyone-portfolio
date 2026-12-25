import Link from "next/link";

import SelfProfileForm from "@/components/SelfProfileForm";
import { requirePageContext } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Player } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PlayerSelfProfilePage() {
  const context = await requirePageContext(["player"]);
  const db = createAdminClient();
  const { data } = await db
    .from("players")
    .select("*")
    .eq("id", context.profile.player_id)
    .maybeSingle();
  const player = data as Player | null;

  if (!player) {
    return (
      <div className="panel p-8 text-center text-muted">
        O teu perfil de jogador não está ligado a nenhum registo do plantel. Fala com a administração.
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">Área do jogador</p>
          <h2 className="display-title mt-1 text-3xl text-white">Meu perfil</h2>
          <p className="mt-2 text-sm text-muted">
            Atualiza a tua biografia e foto. Os restantes dados são geridos pela equipa técnica.
          </p>
        </div>
        <Link href={`/plantel/${player.num}`} target="_blank" className="btn-outline !py-2 !text-[0.68rem]">
          Ver perfil público ↗
        </Link>
      </div>
      <div className="panel mt-6 p-5 md:p-7">
        <SelfProfileForm player={player} />
      </div>
    </div>
  );
}
