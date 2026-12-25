import type { Metadata } from "next";

import SquadGrid from "@/components/SquadGrid";
import { getPlayers } from "@/lib/data";

export const metadata: Metadata = {
  title: "Plantel",
  description: "Conhece todos os jogadores da FLYONE.",
};

export const dynamic = "force-dynamic";

export default async function SquadPage() {
  const players = await getPlayers();

  return (
    <section className="container-x py-14">
      <p className="kicker">Plantel · Futebol 7</p>
      <h1 className="display-title mt-2 text-4xl text-white md:text-6xl">Os nossos jogadores</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Escolhe um jogador para conhecer o perfil completo.
      </p>
      <div className="mt-10">
        <SquadGrid players={players} />
      </div>
    </section>
  );
}
