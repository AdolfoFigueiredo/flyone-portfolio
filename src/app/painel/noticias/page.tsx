import Link from "next/link";
import { Plus, Share2 } from "lucide-react";

import ActionButton from "@/components/ActionButton";
import { requirePageContext } from "@/lib/auth";
import { deletePost } from "@/lib/content-actions";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Post } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PanelPostsPage() {
  const context = await requirePageContext(["admin", "coach"]);
  const db = createAdminClient();
  const { data } = await db.from("posts").select("*").order("updated_at", { ascending: false });
  const posts = (data ?? []) as Post[];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="kicker">Conteúdo</p>
          <h2 className="display-title mt-1 text-3xl text-white">Notícias</h2>
        </div>
        <Link href="/painel/noticias/novo" className="btn-primary">
          <Plus size={15} /> Nova notícia
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="panel mt-6 p-8 text-center text-muted">Ainda não há notícias.</div>
      ) : (
        <div className="mt-6 grid gap-3">
          {posts.map((post) => (
            <div key={post.id} className="panel flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] ${post.status === "published" ? "border-emerald-400/30 text-emerald-300" : "border-white/15 text-muted"}`}>
                    {post.status === "published" ? "Publicada" : "Rascunho"}
                  </span>
                  {post.featured && <span className="text-[0.62rem] uppercase tracking-wider text-cyan">Destaque</span>}
                  <span className="text-xs text-muted">{post.category}</span>
                </div>
                <p className="mt-1 truncate font-display text-lg uppercase text-white">{post.title}</p>
                <p className="text-xs text-muted">
                  {post.published_at ? formatDateTime(post.published_at) : "Sem data de publicação"}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                {post.status === "published" && (
                  <Link href={`/noticias/${post.slug}`} target="_blank" className="text-xs uppercase tracking-wider text-muted hover:text-cyan">Ver</Link>
                )}
                <Link href={`/painel/noticias/${post.id}/social`} className="btn-outline !py-2 !text-[0.68rem]">
                  <Share2 size={13} /> Publicação social
                </Link>
                <Link href={`/painel/noticias/${post.id}`} className="btn-outline !py-2 !text-[0.68rem]">Editar</Link>
                {context.profile.role === "admin" && (
                  <ActionButton action={deletePost} label="Eliminar" hidden={{ id: post.id }} confirm="Eliminar esta notícia?" successLabel="Eliminada." className="text-xs text-red-400 hover:underline" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
