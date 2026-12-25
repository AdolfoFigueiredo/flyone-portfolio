import Link from "next/link";

import CoverMedia from "@/components/CoverMedia";
import type { Post } from "@/lib/types";
import { formatDateShort } from "@/lib/utils";

export default function NewsCard({ post, large = false }: { post: Post; large?: boolean }) {
  return (
    <article className={`group panel hover-lift overflow-hidden ${large ? "md:col-span-2 md:row-span-2" : ""}`}>
      <Link href={`/noticias/${post.slug}`} className="block">
        <CoverMedia
          src={post.cover_path}
          alt={post.title}
          className={large ? "aspect-[16/10]" : "aspect-[16/10]"}
          sizes={large ? "(max-width: 768px) 100vw, 66vw" : "(max-width: 768px) 100vw, 33vw"}
        />
        <div className="p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.18em]">
            <span className="border border-cyan/30 bg-cyan/10 px-2 py-0.5 text-cyan">{post.category}</span>
            <time className="text-muted" dateTime={post.published_at ?? post.created_at}>
              {formatDateShort(post.published_at ?? post.created_at)}
            </time>
          </div>
          <h3 className={`mt-3 font-display uppercase leading-tight text-white ${large ? "text-2xl md:text-4xl" : "text-lg"}`}>
            {post.title}
          </h3>
          {post.excerpt && (
            <p className={`mt-3 text-sm leading-relaxed text-muted ${large ? "md:text-base" : "line-clamp-3"}`}>
              {post.excerpt}
            </p>
          )}
          <span className="mt-5 inline-flex items-center gap-2 font-display text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-cyan">
            Ler notícia <span aria-hidden="true">→</span>
          </span>
        </div>
      </Link>
    </article>
  );
}
