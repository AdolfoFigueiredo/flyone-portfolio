import Link from "next/link";

import PlayerForm from "@/components/PlayerForm";
import { requirePageContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewPlayerPage() {
  await requirePageContext(["admin", "coach"]);

  return (
    <div>
      <Link href="/painel/jogadores" className="text-xs uppercase tracking-wider text-cyan hover:underline">
        ← Jogadores
      </Link>
      <h2 className="display-title mt-3 text-3xl text-white">Novo jogador</h2>
      <div className="panel mt-6 p-5 md:p-7">
        <PlayerForm />
      </div>
    </div>
  );
}
