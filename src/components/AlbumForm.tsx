"use client";

import { useActionState } from "react";

import { saveAlbum, type ActionState } from "@/lib/content-actions";
import { mediaUrl } from "@/lib/public";
import type { Album } from "@/lib/types";

const field = "field mt-2";

export default function AlbumForm({ album }: { album?: Album }) {
  const [state, action, pending] = useActionState(saveAlbum, {} as ActionState);
  const cover = mediaUrl(album?.cover_path);

  return (
    <form action={action} className="grid gap-5 md:grid-cols-2">
      {album && <input type="hidden" name="id" value={album.id} />}
      <label>
        <span className="field-label">Título do álbum *</span>
        <input name="title" required minLength={2} maxLength={120} defaultValue={album?.title ?? ""} className={field} />
      </label>
      <label>
        <span className="field-label">Data do evento</span>
        <input name="event_date" type="date" defaultValue={album?.event_date ?? ""} className={field} />
      </label>
      <label className="md:col-span-2">
        <span className="field-label">Descrição</span>
        <textarea name="description" rows={3} maxLength={600} defaultValue={album?.description ?? ""} className={field} />
      </label>
      <label className="md:col-span-2">
        <span className="field-label">Capa do álbum</span>
        <input name="cover" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className={field} />
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="mt-3 h-28 w-40 border border-white/10 object-cover" />
        )}
      </label>
      <label className="flex items-center gap-3 md:col-span-2">
        <input type="checkbox" name="published" defaultChecked={album?.published ?? true} className="h-4 w-4 accent-cyan" />
        <span className="text-sm text-muted">Visível no site público</span>
      </label>
      {state.error && <p className="text-sm text-red-400 md:col-span-2" role="alert">{state.error}</p>}
      <div className="md:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "A guardar…" : album ? "Guardar alterações" : "Criar álbum"}
        </button>
      </div>
    </form>
  );
}
