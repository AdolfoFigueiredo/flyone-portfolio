import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, MapPin } from "lucide-react";

import PresenceForm from "@/components/PresenceForm";
import { getActiveContext } from "@/lib/auth";
import { getMatchBySlug, isDeadlinePassed } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate, formatTime, kindLabel } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirmar presença",
  robots: { index: false, follow: false },
};

export default async function ConfirmPage({ params }: Props) {
  const { slug } = await params;
  const match = await getMatchBySlug(slug);
  if (!match) notFound();

  const context = await getActiveContext();
  const isPlayer = context?.profile.role === "player" && Boolean(context.profile.player_id);
  let current: "in" | "out" | null = null;
  if (isPlayer && context?.profile.player_id) {
    const db = createAdminClient();
    const { data } = await db
      .from("attendances")
      .select("status")
      .eq("match_id", match.id)
      .eq("player_id", context.profile.player_id)
      .maybeSingle();
    current = (data?.status as "in" | "out" | undefined) ?? null;
  }

  const closed = match.status !== "scheduled" || isDeadlinePassed(match);

  return (
    <section className="container-x max-w-3xl py-14">
      <Link href={`/jogos/${match.slug}`} className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan hover:underline">
        ← Voltar ao jogo
      </Link>

      <div className="panel mt-6 overflow-hidden">
        <div className="border-b border-white/10 bg-gradient-to-r from-[#08214d] to-[#041025] p-6 md:p-8">
          <p className="kicker">Confirmar presença · {kindLabel(match.kind)}</p>
          <h1 className="display-title mt-3 text-3xl text-white md:text-5xl">
            FLYONE <span className="text-cyan">vs</span> {match.opponent}
          </h1>
          <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted">
            <span className="flex items-center gap-2"><Clock size={15} className="text-cyan" /> {formatDate(match.starts_at)} · {formatTime(match.starts_at)}</span>
            <span className="flex items-center gap-2"><MapPin size={15} className="text-cyan" /> {match.venue || "Local a definir"}</span>
          </div>
        </div>

        <div className="p-6 md:p-8">
          {closed ? (
            <div>
              <h2 className="font-display text-xl uppercase text-white">Prazo encerrado</h2>
              <p className="mt-3 text-sm text-muted">
                As confirmações para este jogo fecham automaticamente 24 horas antes do início. A lista de convocados já está disponível na página do jogo.
              </p>
              <Link href={`/jogos/${match.slug}#convocados`} className="btn-outline mt-5">
                Ver convocados
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6 border border-cyan/20 bg-cyan/5 p-4 text-sm text-muted">
                Prazo limite: <strong className="text-white">{formatDate(match.rsvp_deadline)} às {formatTime(match.rsvp_deadline)}</strong>.
                Quando o prazo terminar, a lista de convocados é publicada automaticamente.
              </div>
              <PresenceForm
                slug={match.slug}
                mode={isPlayer ? "player" : "guest"}
                current={current}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
