import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import PhotoGallery from "@/components/PhotoGallery";
import { getAlbumBySlug, getAlbumPhotos } from "@/lib/data";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const album = await getAlbumBySlug(slug);
  if (!album) return { title: "Álbum não encontrado" };
  return { title: album.title, description: album.description };
}

export default async function AlbumPage({ params }: Props) {
  const { slug } = await params;
  const album = await getAlbumBySlug(slug);
  if (!album) notFound();
  const photos = await getAlbumPhotos(album.id);

  return (
    <section className="container-x py-12">
      <Link href="/galeria" className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan hover:underline">
        ← Galeria
      </Link>
      <div className="mt-6 max-w-3xl">
        {album.event_date && (
          <p className="kicker">{formatDate(`${album.event_date}T12:00:00+01:00`)}</p>
        )}
        <h1 className="display-title mt-2 text-4xl text-white md:text-6xl">{album.title}</h1>
        {album.description && <p className="mt-4 text-muted">{album.description}</p>}
      </div>
      <PhotoGallery photos={photos} />
    </section>
  );
}
