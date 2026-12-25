import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { requirePageContext } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { MatchRequest, OutboxItem } from "@/lib/types";
import { formatDateTime, kindLabel, requestStatusLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PanelRequestsPage() {
  await requirePageContext(["admin", "coach"]);
  const db = createAdminClient();
  const [{ data: requestsData }, { data: outboxData }] = await Promise.all([
    db.from("match_requests").select("*").order("created_at", { ascending: false }),
    db.from("notification_outbox").select("*").order("created_at", { ascending: false }),
  ]);
  const requests = (requestsData ?? []) as MatchRequest[];
  const outbox = (outboxData ?? []) as OutboxItem[];
  const outboxByRequest = new Map<string, OutboxItem>();
  for (const item of outbox) {
    const requestId = String((item.payload as Record<string, unknown>)?.request_id ?? "");
    if (requestId && !outboxByRequest.has(requestId)) outboxByRequest.set(requestId, item);
  }

  return (
    <div>
      <div>
        <p className="kicker">Visitantes</p>
        <h2 className="display-title mt-1 text-3xl text-white">Pedidos de jogo</h2>
        <p className="mt-2 text-sm text-muted">
          Pedidos privados enviados pelo formulário público. Aceitar leva-te à criação do jogo já preenchido.
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="panel mt-6 p-8 text-center text-muted">Ainda não há pedidos.</div>
      ) : (
        <div className="mt-6 grid gap-3">
          {requests.map((request) => {
            const outboxItem = outboxByRequest.get(request.id);
            return (
              <Link
                key={request.id}
                href={`/painel/pedidos/${request.id}`}
                className="panel block p-4 hover:border-cyan/40 md:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-base font-semibold uppercase text-white">{request.team_name}</p>
                    <p className="mt-1 text-xs text-muted">
                      {request.contact_name} · {request.phone}
                      {request.email ? ` · ${request.email}` : ""}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {kindLabel(request.kind)} ·{" "}
                      {request.preferred_date ? formatDateTime(request.preferred_date) : "Data a combinar"}
                      {request.venue ? ` · ${request.venue}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {outboxItem?.status === "failed" && (
                      <span className="flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-wider text-amber-300">
                        <AlertTriangle size={11} /> WhatsApp falhou
                      </span>
                    )}
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] ${
                        request.status === "new"
                          ? "border-cyan/40 text-cyan"
                          : request.status === "accepted"
                            ? "border-emerald-400/40 text-emerald-300"
                            : request.status === "declined"
                              ? "border-red-400/40 text-red-300"
                              : "border-white/15 text-muted"
                      }`}
                    >
                      {requestStatusLabel(request.status)}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
