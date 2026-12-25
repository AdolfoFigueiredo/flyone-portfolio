"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";

import { mediaUrl } from "@/lib/public";
import type { AlbumPhoto } from "@/lib/types";

export default function PhotoGallery({ photos }: { photos: AlbumPhoto[] }) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") setActive((i) => (i === null ? null : (i + 1) % photos.length));
      if (event.key === "ArrowLeft") setActive((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, photos.length]);

  if (photos.length === 0) {
    return <div className="panel mt-8 p-10 text-center text-muted">Este álbum ainda não tem fotos.</div>;
  }

  const current = active !== null ? photos[active] : null;
  const currentUrl = current ? mediaUrl(current.path) : null;

  return (
    <>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => {
          const url = mediaUrl(photo.path);
          if (!url) return null;
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActive(index)}
              className="group relative aspect-[4/3] overflow-hidden border border-white/10 bg-card text-left"
              aria-label={`Abrir foto ${index + 1}${photo.caption ? `: ${photo.caption}` : ""}`}
            >
              <Image src={url} alt={photo.caption || `Foto ${index + 1}`} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
              {photo.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 text-xs text-white/85">
                  {photo.caption}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {current && currentUrl && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/92 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Visualizador de fotos"
          onClick={() => setActive(null)}
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:border-cyan hover:text-cyan"
            aria-label="Fechar"
          >
            <X size={22} />
          </button>
          <div className="relative h-[78vh] w-full max-w-6xl" onClick={(event) => event.stopPropagation()}>
            <Image src={currentUrl} alt={current.caption || "Foto"} fill sizes="100vw" className="object-contain" />
          </div>
          {photos.length > 1 && (
            <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-4" onClick={(event) => event.stopPropagation()}>
              <button type="button" className="btn-outline" onClick={() => setActive((i) => (i === null ? null : (i - 1 + photos.length) % photos.length))}>← Anterior</button>
              <span className="text-xs text-white/70">{(active ?? 0) + 1} / {photos.length}</span>
              <button type="button" className="btn-outline" onClick={() => setActive((i) => (i === null ? null : (i + 1) % photos.length))}>Seguinte →</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
