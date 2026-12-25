import type { Metadata } from "next";

import NewsCard from "@/components/NewsCard";
import { getPosts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Notícias",
  description: "As últimas notícias da FLYONE Futebol 7.",
};

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const posts = await getPosts();
  const [lead, ...rest] = posts;

  return (
    <section className="container-x py-14">
      <p className="kicker">Editorial</p>
      <h1 className="display-title mt-2 text-4xl text-white md:text-6xl">Notícias</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Jogos, decisões, bastidores e tudo o que acontece dentro e fora do campo.
      </p>

      {posts.length === 0 ? (
        <div className="panel mt-10 p-10 text-center text-muted">Ainda não há notícias publicadas.</div>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {lead && <NewsCard post={lead} large />}
          {rest.map((post) => (
            <NewsCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}
