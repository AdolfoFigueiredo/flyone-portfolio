import Link from "next/link";
import { notFound } from "next/navigation";
import { Share2 } from "lucide-react";

import ActionButton from "@/components/ActionButton";
import PostForm from "@/components/PostForm";
import { requirePageContext } from "@/lib/auth";
import { deletePost } from "@/lib/content-actions";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Match, Post } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ guardado?: string }>;
};

export default async function EditPostPage({ params, searchParams }: Props) {
  const context = await requirePageContext(["admin", "coach"]);
  const { id } = await params;
  const query = await searchParams;
  const db = createAdminClient();
  const [{ data: postData }, { data: matchesData }] = await Promise.all([
    db.from("posts").select("*").eq("id", id).maybeSingle(),
    db.from("matches").select("id, opponent, starts_at").order("starts_at", { ascending: false }),
  ]);
  const post = postData as Post | null;
  if (!post) notFound();
  const matches = (matchesData ?? []) as Pick<Match, "id" | "opponent" | "starts_at">[];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/painel/noticias" className="text-xs uppercase tracking-wider text-cyan hover:underline">← Notícias</Link>
          <h2 className="display-title mt-3 text-3xl text-white">Editar notícia</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/painel/noticias/${post.id}/social`} className="btn-outline !py-2 !text-[0.68rem]">
            <Share2 size={13} /> Publicação social
          </Link>
          {post.status === "published" && (
            <Link href={`/noticias/${post.slug}`} target="_blank" className="btn-outline !py-2 !text-[0.68rem]">Ver no site ↗</Link>
          )}
          {context.profile.role === "admin" && (
            <ActionButton action={deletePost} label="Eliminar" hidden={{ id: post.id }} confirm="Eliminar esta notícia?" successLabel="Eliminada." className="text-xs text-red-400 hover:underline" />
          )}
        </div>
      </div>
      {query.guardado && (
        <p className="mt-4 border border-emerald-400/25 bg-emerald-400/10 p-3 text-sm text-emerald-300">Notícia guardada.</p>
      )}
      <div className="panel mt-6 p-5 md:p-7">
        <PostForm post={post} matches={matches} />
      </div>
    </div>
  );
}
