import Link from "next/link";
import { notFound } from "next/navigation";
import { Share2 } from "lucide-react";

import SocialPostStudio from "@/components/SocialPostStudio";
import { requirePageContext } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Post } from "@/lib/types";
import { formatDateShort } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

function plainExcerpt(post: Post): string {
  const source =
    post.excerpt?.trim() ||
    post.body
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/^[-*]\s+/gm, "")
      .replace(/[*_`>]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  return source.slice(0, 220).trimEnd();
}

export default async function SocialPostPage({ params }: Props) {
  const { id } = await params;
  await requirePageContext(["admin", "coach"]);
  const db = createAdminClient();
  const { data } = await db.from("posts").select("*").eq("id", id).maybeSingle();
  const post = data as Post | null;
  if (!post) notFound();

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://flyonefc.vercel.app").replace(/\/+$/, "");
  const postUrl = `${siteUrl}/noticias/${post.slug}`;
  const siteLabel = new URL(postUrl).host.replace(/^www\./, "");
  const dateLabel = formatDateShort(post.published_at ?? post.created_at);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href={`/painel/noticias/${post.id}`} className="text-xs uppercase tracking-wider text-cyan hover:underline">
            ← Editar notícia
          </Link>
          <p className="kicker mt-3">Redes sociais</p>
          <h2 className="display-title mt-1 flex items-center gap-3 text-3xl text-white">
            <Share2 size={24} className="text-cyan" /> Publicação social
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Gera um cartão pronto a publicar a partir de &ldquo;{post.title}&rdquo;. Escolhe o
            formato, descarrega o PNG e usa a legenda sugerida.
          </p>
        </div>
        {post.status === "published" && (
          <Link href={`/noticias/${post.slug}`} target="_blank" className="btn-outline !py-2 !text-[0.68rem]">
            Ver notícia ↗
          </Link>
        )}
      </div>

      <div className="mt-6">
        <SocialPostStudio
          key={post.id}
          postId={post.id}
          slug={post.slug}
          title={post.title}
          excerpt={plainExcerpt(post)}
          category={post.category || "Clube"}
          dateLabel={dateLabel}
          postUrl={postUrl}
          siteLabel={siteLabel}
          hasCover={Boolean(post.cover_path)}
          isPublished={post.status === "published"}
        />
      </div>
    </div>
  );
}
