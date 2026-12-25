import type { Metadata } from "next";
import Link from "next/link";

import CoverMedia from "@/components/CoverMedia";
import { getAlbums } from "@/lib/data";
import { formatDateShort } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Galeria",
  description: "Fotos dos jogos, treinos e momentos da FLYONE.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const albums = await getAlbums();

  return (
    <section className="container-x py-14">
      <p className="kicker">Momentos</p>
      <h1 className="display-title mt-2 text-4xl text-white md:text-6xl">Galeria</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Os momentos que ficam dentro e fora do campo.
      </p>

      {albums.length === 0 ? (
        <div className="panel mt-10 p-10 text-center text-muted">Ainda não há álbuns publicados.</div>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {albums.map((album) => (
            <Link key={album.id} href={`/galeria/${album.slug}`} className="group panel hover-lift overflow-hidden">
              <CoverMedia src={album.cover_path} alt={album.title} className="aspect-[4/3]" />
              <div className="p-5">
                {album.event_date && (
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-cyan">
                    {formatDateShort(`${album.event_date}T12:00:00+01:00`)}
                  </p>
                )}
                <h2 className="mt-2 font-display text-xl uppercase text-white">{album.title}</h2>
                {album.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{album.description}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
