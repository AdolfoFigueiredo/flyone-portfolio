import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import ActionButton from "@/components/ActionButton";
import AlbumForm from "@/components/AlbumForm";
import AlbumPhotosForm from "@/components/AlbumPhotosForm";
import { requirePageContext } from "@/lib/auth";
import { deleteAlbum, deleteAlbumPhoto } from "@/lib/content-actions";
import { mediaUrl } from "@/lib/public";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Album, AlbumPhoto } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ guardado?: string }>;
};

export default async function EditAlbumPage({ params, searchParams }: Props) {
  const context = await requirePageContext(["admin", "coach"]);
  const { id } = await params;
  const query = await searchParams;
  const db = createAdminClient();
  const [{ data: albumData }, { data: photosData }] = await Promise.all([
    db.from("albums").select("*").eq("id", id).maybeSingle(),
    db.from("album_photos").select("*").eq("album_id", id).order("sort_order", { ascending: true }),
  ]);
  const album = albumData as Album | null;
  if (!album) notFound();
  const photos = (photosData ?? []) as AlbumPhoto[];

  return (
    <div className="space-y-8">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link href="/painel/galeria" className="text-xs uppercase tracking-wider text-cyan hover:underline">
              ← Galeria
            </Link>
            <h2 className="display-title mt-3 text-3xl text-white">{album.title}</h2>
          </div>
          <div className="flex items-center gap-3">
            {album.published && (
              <Link href={`/galeria/${album.slug}`} target="_blank" className="btn-outline !py-2 !text-[0.68rem]">
                Ver no site ↗
              </Link>
            )}
            {context.profile.role === "admin" && (
              <ActionButton
                action={deleteAlbum}
                label="Eliminar álbum"
                hidden={{ id: album.id }}
                confirm="Eliminar este álbum e todas as fotos?"
                successLabel="Eliminado."
                className="text-xs text-red-400 hover:underline"
              />
            )}
          </div>
        </div>
        {query.guardado && (
          <p className="mt-4 border border-emerald-400/25 bg-emerald-400/10 p-3 text-sm text-emerald-300">
            Álbum guardado.
          </p>
        )}
      </div>

      <section>
        <h3 className="font-display text-lg uppercase text-white">Fotos ({photos.length})</h3>
        <div className="mt-4">
          <AlbumPhotosForm albumId={album.id} />
        </div>
        {photos.length > 0 && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {photos.map((photo) => {
              const url = mediaUrl(photo.path);
              return (
                <div key={photo.id} className="panel overflow-hidden">
                  <div className="relative aspect-[4/3] bg-card">
                    {url && (
                      <Image src={url} alt={photo.caption || album.title} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover" />
                    )}
                  </div>
                  <div className="p-3">
                    {photo.caption && <p className="mb-2 text-xs text-muted">{photo.caption}</p>}
                    <ActionButton
                      action={deleteAlbumPhoto}
                      label="Remover foto"
                      hidden={{ id: photo.id }}
                      confirm="Remover esta foto do álbum?"
                      successLabel="Removida."
                      className="text-xs text-red-400 hover:underline"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h3 className="font-display text-lg uppercase text-white">Dados do álbum</h3>
        <div className="panel mt-4 p-5 md:p-7">
          <AlbumForm album={album} />
        </div>
      </section>
    </div>
  );
}
