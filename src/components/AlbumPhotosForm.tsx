"use client";

import { useActionState } from "react";

import { addAlbumPhotos, type ActionState } from "@/lib/content-actions";

export default function AlbumPhotosForm({ albumId }: { albumId: string }) {
  const [state, action, pending] = useActionState(addAlbumPhotos, {} as ActionState);

  return (
    <form action={action} className="panel p-5">
      <input type="hidden" name="album_id" value={albumId} />
      <label className="block">
        <span className="field-label">Adicionar fotos (até 20)</span>
        <input name="photos" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple required className="field mt-2" />
      </label>
      {state.error && <p className="mt-3 text-sm text-red-400" role="alert">{state.error}</p>}
      {state.success && <p className="mt-3 text-sm text-emerald-400" role="status">{state.message}</p>}
      <button type="submit" disabled={pending} className="btn-primary mt-4">
        {pending ? "A carregar…" : "Carregar fotos"}
      </button>
    </form>
  );
}
