import type { MetadataRoute } from "next";

import { getAlbums, getMatches, getPlayers, getPosts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://flyonefc.vercel.app";
  const [players, posts, matches, albums] = await Promise.all([
    getPlayers().catch(() => []),
    getPosts().catch(() => []),
    getMatches().catch(() => []),
    getAlbums().catch(() => []),
  ]);

  return [
    { url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/noticias`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/jogos`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/plantel`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/galeria`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/pedir-jogo`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/sobre`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/patrocinadores`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contacto`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    ...players.map((player) => ({
      url: `${base}/plantel/${player.num}`,
      lastModified: new Date(player.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...posts.map((post) => ({
      url: `${base}/noticias/${post.slug}`,
      lastModified: new Date(post.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...matches.map((match) => ({
      url: `${base}/jogos/${match.slug}`,
      lastModified: new Date(match.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...albums.map((album) => ({
      url: `${base}/galeria/${album.slug}`,
      lastModified: new Date(album.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
