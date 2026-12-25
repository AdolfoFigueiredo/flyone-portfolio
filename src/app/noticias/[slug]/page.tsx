import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import CoverMedia from "@/components/CoverMedia";
import NewsBody from "@/components/NewsBody";
import NewsCard from "@/components/NewsCard";
import { getPostBySlug, getPosts } from "@/lib/data";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Notícia não encontrada" };
  return {
    title: post.title,
    description: post.excerpt || post.body.slice(0, 150),
    openGraph: {
      title: `${post.title} · FLYONE`,
      description: post.excerpt,
      type: "article",
      publishedTime: post.published_at ?? post.created_at,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const all = await getPosts(4);
  const related = all.filter((item) => item.id !== post.id).slice(0, 3);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://flyonefc.vercel.app";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at ?? post.created_at,
    dateModified: post.updated_at,
    articleSection: post.category,
    publisher: { "@type": "Organization", name: "FLYONE" },
    mainEntityOfPage: `${siteUrl}/noticias/${post.slug}`,
  };

  return (
    <article className="pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="relative h-[26rem] overflow-hidden md:h-[34rem]">
        <CoverMedia
          src={post.cover_path}
          alt={post.title}
          className="absolute inset-0 h-full w-full"
          sizes="100vw"
          priority
          markClassName="w-48 opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/10" />
        <div className="container-x relative flex h-full items-end pb-10">
          <div className="max-w-3xl">
            <Link href="/noticias" className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan hover:underline">
              ← Notícias
            </Link>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-[0.18em]">
              <span className="bg-cyan px-2.5 py-1 text-[#021024]">{post.category}</span>
              <time className="text-white/65" dateTime={post.published_at ?? post.created_at}>
                {formatDate(post.published_at ?? post.created_at)}
              </time>
            </div>
            <h1 className="display-title mt-4 text-4xl text-white md:text-6xl">{post.title}</h1>
            {post.excerpt && <p className="mt-4 text-lg text-white/75">{post.excerpt}</p>}
          </div>
        </div>
      </div>

      <div className="container-x mt-10 max-w-3xl">
        <NewsBody body={post.body} />
      </div>

      {related.length > 0 && (
        <aside className="container-x mt-16 border-t border-white/10 pt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="kicker">Continua</p>
              <h2 className="display-title mt-2 text-2xl text-white md:text-3xl">Mais notícias</h2>
            </div>
            <Link href="/noticias" className="text-xs uppercase tracking-[0.18em] text-cyan hover:underline">Ver todas</Link>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <NewsCard key={item.id} post={item} />
            ))}
          </div>
        </aside>
      )}
    </article>
  );
}
