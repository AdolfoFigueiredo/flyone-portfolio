"use client";

import { useActionState } from "react";

import ActionButton from "@/components/ActionButton";
import { removeGalleryImage, savePlayer, type ActionState } from "@/lib/content-actions";
import { mediaUrl } from "@/lib/public";
import type { Player } from "@/lib/types";

const field = "field mt-2";

export default function PlayerForm({ player, limited = false }: { player?: Player; limited?: boolean }) {
  const [state, action, pending] = useActionState(savePlayer, {} as ActionState);
  const gallery = player?.gallery ?? [];

  return (
    <form action={action} className="grid gap-5 md:grid-cols-2">
      {player && <input type="hidden" name="id" value={player.id} />}

      {!limited && (
        <>
          <label>
            <span className="field-label">Número *</span>
            <input name="num" type="number" min="1" required defaultValue={player?.num ?? ""} className={field} />
          </label>
          <label>
            <span className="field-label">Nome *</span>
            <input name="name" required defaultValue={player?.name ?? ""} className={field} />
          </label>
          <label>
            <span className="field-label">Posição</span>
            <input name="position" defaultValue={player?.position ?? ""} className={field} placeholder="Ex.: Guarda-redes" />
          </label>
          <label>
            <span className="field-label">Idade</span>
            <input name="age" type="number" min="10" max="60" defaultValue={player?.age ?? ""} className={field} />
          </label>
          <label>
            <span className="field-label">Pé preferido</span>
            <input name="foot" defaultValue={player?.foot ?? ""} className={field} placeholder="Direito / Esquerdo" />
          </label>
          <label>
            <span className="field-label">Nacionalidade</span>
            <input name="nationality" defaultValue={player?.nationality ?? ""} className={field} placeholder="Angolana" />
          </label>
          <label>
            <span className="field-label">Altura (cm)</span>
            <input name="height_cm" type="number" min="100" max="230" defaultValue={player?.height_cm ?? ""} className={field} />
          </label>
        </>
      )}

      {limited && (
        <>
          <input type="hidden" name="num" value={player?.num ?? 0} />
          <input type="hidden" name="name" value={player?.name ?? ""} />
          <input type="hidden" name="position" value={player?.position ?? ""} />
          <input type="hidden" name="age" value={player?.age ?? ""} />
          <input type="hidden" name="foot" value={player?.foot ?? ""} />
          <input type="hidden" name="nationality" value={player?.nationality ?? ""} />
          <input type="hidden" name="height_cm" value={player?.height_cm ?? ""} />
        </>
      )}

      <label className="md:col-span-2">
        <span className="field-label">Biografia</span>
        <textarea name="bio" rows={4} maxLength={3000} defaultValue={player?.bio ?? ""} className={field} />
      </label>

      <label className="md:col-span-2">
        <span className="field-label">Foto principal</span>
        <input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className={field} />
      </label>
      {!limited && (
        <label className="md:col-span-2">
          <span className="field-label">Adicionar fotos à galeria</span>
          <input name="gallery" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className={field} />
        </label>
      )}

      {gallery.length > 0 && (
        <div className="md:col-span-2">
          <p className="field-label">Imagens atuais</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {gallery.map((path) => {
              const url = mediaUrl(path);
              return (
                <div key={path} className="w-28">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {url && <img src={url} alt="" className="aspect-square w-full rounded border border-white/10 object-cover" />}
                  {!limited && (
                    <div className="mt-1">
                      <ActionButton
                        action={removeGalleryImage}
                        label="Remover"
                        hidden={{ id: player!.id, path }}
                        confirm="Remover esta imagem?"
                        className="text-xs text-red-400 hover:underline"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {state.error && <p className="text-sm text-red-400 md:col-span-2" role="alert">{state.error}</p>}
      <div className="md:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "A guardar…" : limited ? "Guardar o meu perfil" : "Guardar jogador"}
        </button>
      </div>
    </form>
  );
}
