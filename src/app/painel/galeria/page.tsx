import Link from "next/link";
import { Plus } from "lucide-react";

import ActionButton from "@/components/ActionButton";
import CoverMedia from "@/components/CoverMedia";
import { requirePageContext } from "@/lib/auth";
import { deleteAlbum } from "@/lib/content-actions";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Album } from "@/lib/types";
import { formatDateNumeric } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PanelGalleryPage() {
  const context = await requirePageContext(["admin", "coach"]);
  const db = createAdminClient();
  const [{ data: albumsData }, { data: photoData }] = await Promise.all([
    db.from("albums").select("*").order("event_date", { ascending: false }),
    db.from("album_photos").select("album_id"),
  ]);
  const albums = (albumsData ?? []) as Album[];
  const counts = new Map<string, number>();
  for (const row of photoData ?? []) {
    counts.set(row.album_id, (counts.get(row.album_id) ?? 0) + 1);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="kicker">Momentos</p>
          <h2 className="display-title mt-1 text-3xl text-white">Galeria</h2>
        </div>
        <Link href="/painel/galeria/novo" className="btn-primary">
          <Plus size={15} /> Novo álbum
        </Link>
      </div>

      {albums.length === 0 ? (
        <div className="panel mt-6 p-8 text-center text-muted">Ainda não há álbuns.</div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map((album) => (
            <div key={album.id} className="panel overflow-hidden">
              <CoverMedia src={album.cover_path} alt={album.title} className="aspect-[4/3]" />
              <div className="p-4">
                <div className="flex items-center gap-2 text-[0.62rem] uppercase tracking-wider">
                  <span className={`rounded-full border px-2 py-0.5 font-semibold ${album.published ? "border-emerald-400/35 text-emerald-300" : "border-white/15 text-muted"}`}>
                    {album.published ? "Publicado" : "Rascunho"}
                  </span>
                  <span className="text-muted">{counts.get(album.id) ?? 0} foto(s)</span>
                </div>
                <p className="mt-2 truncate font-display text-lg font-semibold uppercase text-white">{album.title}</p>
                {album.event_date && <p className="text-xs text-muted">{formatDateNumeric(`${album.event_date}T12:00:00+01:00`)}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
                  <Link href={`/painel/galeria/${album.id}`} className="btn-outline !py-1.5 !text-[0.64rem]">
                    Gerir
                  </Link>
                  {album.published && (
                    <Link href={`/galeria/${album.slug}`} target="_blank" className="text-xs uppercase tracking-wider text-muted hover:text-cyan">
                      Ver ↗
                    </Link>
                  )}
                  {context.profile.role === "admin" && (
                    <ActionButton
                      action={deleteAlbum}
                      label="Eliminar"
                      hidden={{ id: album.id }}
                      confirm="Eliminar este álbum e todas as fotos?"
                      successLabel="Eliminado."
                      className="text-xs text-red-400 hover:underline"
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
