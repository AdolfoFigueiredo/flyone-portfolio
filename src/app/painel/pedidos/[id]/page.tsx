import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CalendarPlus, FileText, RefreshCw } from "lucide-react";

import { decideMatchRequest, retryNotification } from "@/lib/actions";
import { requirePageContext } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { MatchRequest, OutboxItem } from "@/lib/types";
import { formatDateTime, kindLabel, requestStatusLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function RequestDetailPage({ params }: Props) {
  await requirePageContext(["admin", "coach"]);
  const { id } = await params;
  const db = createAdminClient();
  const [{ data: requestData }, { data: outboxData }] = await Promise.all([
    db.from("match_requests").select("*").eq("id", id).maybeSingle(),
    db.from("notification_outbox").select("*").order("created_at", { ascending: false }),
  ]);
  const request = requestData as MatchRequest | null;
  if (!request) notFound();

  const outbox = ((outboxData ?? []) as OutboxItem[]).filter(
    (item) => String((item.payload as Record<string, unknown>)?.request_id ?? "") === request.id,
  );

  let attachmentUrl: string | null = null;
  if (request.attachment_path) {
    const { data } = await db.storage.from("requests").createSignedUrl(request.attachment_path, 60 * 30);
    attachmentUrl = data?.signedUrl ?? null;
  }

  const fields: [string, string][] = [
    ["Equipa", request.team_name],
    ["Responsável", request.contact_name],
    ["Telefone / WhatsApp", request.phone],
    ["Email", request.email || "—"],
    ["Tipo de jogo", kindLabel(request.kind)],
    ["Data pretendida", request.preferred_date ? formatDateTime(request.preferred_date) : "A combinar"],
    ["Data alternativa", request.alternative_date ? formatDateTime(request.alternative_date) : "—"],
    ["Local", request.venue || "—"],
    ["Cidade", request.city || "—"],
    ["Recebido em", formatDateTime(request.created_at)],
  ];

  return (
    <div className="space-y-7">
      <div>
        <Link href="/painel/pedidos" className="text-xs uppercase tracking-wider text-cyan hover:underline">
          ← Pedidos
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h2 className="display-title text-3xl text-white">{request.team_name}</h2>
          <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted">
            {requestStatusLabel(request.status)}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <section className="panel p-5 md:p-7">
            <h3 className="font-display text-lg uppercase text-white">Dados do pedido</h3>
            <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {fields.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">{label}</dt>
                  <dd className="mt-1 break-words text-sm text-white">{value}</dd>
                </div>
              ))}
            </dl>
            {request.message && (
              <div className="mt-5 border-t border-white/10 pt-5">
                <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">Mensagem</p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{request.message}</p>
              </div>
            )}
            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">Anexo (privado)</p>
              {attachmentUrl ? (
                <a href={attachmentUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-3 !py-2 !text-[0.68rem]">
                  <FileText size={14} /> Abrir anexo (link temporário)
                </a>
              ) : (
                <p className="mt-2 text-sm text-muted">Sem anexo.</p>
              )}
            </div>
          </section>

          <section className="panel p-5 md:p-7">
            <h3 className="font-display text-lg uppercase text-white">Decisão</h3>
            <p className="mt-1 text-xs text-muted">O visitante nunca vê o estado nem a decisão.</p>
            <form action={decideMatchRequest} className="mt-4 space-y-4">
              <input type="hidden" name="id" value={request.id} />
              <label className="block">
                <span className="field-label">Notas internas</span>
                <textarea
                  name="internal_notes"
                  rows={3}
                  defaultValue={request.internal_notes}
                  className="field mt-2"
                  placeholder="Contacto feito, condições combinadas, etc."
                />
              </label>
              <div className="flex flex-wrap gap-3">
                <button type="submit" name="decision" value="contacted" className="btn-outline">
                  Marcar em contacto
                </button>
                <button type="submit" name="decision" value="declined" className="btn-outline !border-red-400/40 !text-red-300">
                  Recusar
                </button>
                <button type="submit" name="decision" value="accepted" className="btn-primary">
                  <CalendarPlus size={15} /> Aceitar e criar jogo
                </button>
              </div>
            </form>
            {request.converted_match_id && (
              <p className="mt-4 text-sm text-muted">
                Jogo criado a partir deste pedido.{" "}
                <Link href={`/painel/jogos/${request.converted_match_id}`} className="text-cyan hover:underline">
                  Abrir jogo →
                </Link>
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <div className="panel p-5">
            <h3 className="font-display text-sm uppercase tracking-[0.16em] text-cyan">Notificações WhatsApp</h3>
            {outbox.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Nenhuma notificação registada para este pedido.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {outbox.map((item) => (
                  <div key={item.id} className="border border-white/10 bg-black/15 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold uppercase tracking-wider text-white">{item.status}</span>
                      <span className="text-muted">Tentativas: {item.attempts}</span>
                    </div>
                    {item.last_error && (
                      <p className="mt-2 flex items-start gap-1.5 text-amber-300">
                        <AlertTriangle size={13} className="mt-0.5 shrink-0" /> {item.last_error}
                      </p>
                    )}
                    {item.status !== "sent" && (
                      <form action={retryNotification} className="mt-3">
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="request_id" value={request.id} />
                        <button type="submit" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan hover:underline">
                          <RefreshCw size={12} /> Reenviar
                        </button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            )}
            <p className="mt-4 text-xs text-muted">
              Configura o número do admin nas <Link href="/painel/definicoes" className="text-cyan hover:underline">definições</Link>.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
