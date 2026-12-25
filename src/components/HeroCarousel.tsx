"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { mediaUrl } from "@/lib/public";
import type { Post } from "@/lib/types";
import { formatDateShort } from "@/lib/utils";

export default function HeroCarousel({ posts }: { posts: Post[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (posts.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % posts.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [posts.length]);

  if (posts.length === 0) return null;
  const active = posts[index];
  const image = mediaUrl(active.cover_path);

  return (
    <section className="relative" aria-label="Notícia em destaque">
      <div className="relative h-[30rem] overflow-hidden md:h-[36rem]">
        {image ? (
          <Image
            key={active.id}
            src={image}
            alt={active.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0d2d61] to-bg" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/65 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg/85 via-bg/20 to-transparent" />

        <div className="container-x relative flex h-full items-end pb-10 md:pb-14">
          <div key={active.id} className="animate-rise max-w-2xl">
            <div className="flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.22em]">
              <span className="bg-cyan px-2.5 py-1 text-[#021024]">{active.category}</span>
              <span className="text-white/70">{formatDateShort(active.published_at ?? active.created_at)}</span>
            </div>
            <h1 className="display-title mt-4 text-4xl text-white md:text-6xl">
              {active.title}
            </h1>
            {active.excerpt && <p className="mt-4 max-w-xl text-base text-white/75 md:text-lg">{active.excerpt}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href={`/noticias/${active.slug}`} className="btn-primary">
                Ler notícia
              </Link>
              {posts.length > 1 && (
                <div className="ml-1 flex gap-1.5" aria-label="Escolher destaque">
                  {posts.map((post, itemIndex) => (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => setIndex(itemIndex)}
                      aria-label={`Ver destaque ${itemIndex + 1}`}
                      aria-current={itemIndex === index}
                      className={`h-1.5 transition-all ${itemIndex === index ? "w-8 bg-cyan" : "w-3 bg-white/30 hover:bg-white/60"}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
