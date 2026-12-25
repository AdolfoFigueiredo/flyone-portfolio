"use client";

import { useActionState } from "react";

import { savePost, type ActionState } from "@/lib/content-actions";
import { mediaUrl } from "@/lib/public";
import type { Match, Post } from "@/lib/types";
import { toLuandaInput } from "@/lib/utils";

const field = "field mt-2";

export default function PostForm({
  post,
  matches,
}: {
  post?: Post;
  matches: Pick<Match, "id" | "opponent" | "starts_at">[];
}) {
  const [state, action, pending] = useActionState(savePost, {} as ActionState);
  const cover = mediaUrl(post?.cover_path);

  return (
    <form action={action} className="grid gap-5 md:grid-cols-2">
      {post && <input type="hidden" name="id" value={post.id} />}
      <label className="md:col-span-2">
        <span className="field-label">Título *</span>
        <input name="title" required minLength={3} maxLength={160} defaultValue={post?.title ?? ""} className={field} />
      </label>
      <label>
        <span className="field-label">Categoria</span>
        <input name="category" maxLength={50} defaultValue={post?.category ?? "Clube"} className={field} placeholder="Clube, Jogos, Bastidores…" />
      </label>
      <label>
        <span className="field-label">Estado</span>
        <select name="status" defaultValue={post?.status ?? "draft"} className={field}>
          <option value="draft">Rascunho</option>
          <option value="published">Publicado</option>
        </select>
      </label>
      <label className="md:col-span-2">
        <span className="field-label">Resumo</span>
        <textarea name="excerpt" rows={2} maxLength={400} defaultValue={post?.excerpt ?? ""} className={field} />
      </label>
      <label className="md:col-span-2">
        <span className="field-label">Texto da notícia</span>
        <textarea
          name="body"
          rows={16}
          defaultValue={post?.body ?? ""}
          className={`${field} font-mono text-[0.84rem] leading-relaxed`}
          placeholder={"Escreve aqui a notícia.\n\n## Um subtítulo\n\nNovo parágrafo.\n\n- ponto um\n- ponto dois"}
        />
        <span className="mt-1 block text-xs text-muted">Parágrafos separados por linha vazia. Usa <code>## </code> para subtítulos e <code>- </code> para listas.</span>
      </label>
      <label>
        <span className="field-label">Data de publicação (opcional)</span>
        <input name="published_at" type="datetime-local" defaultValue={toLuandaInput(post?.published_at ?? undefined)} className={field} />
        <span className="mt-1 block text-xs text-muted">Se ficares em branco, usa o momento em que publicares.</span>
      </label>
      <label>
        <span className="field-label">Jogo relacionado (opcional)</span>
        <select name="match_id" defaultValue={post?.match_id ?? ""} className={field}>
          <option value="">Nenhum</option>
          {matches.map((match) => (
            <option key={match.id} value={match.id}>{match.opponent}</option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-3 md:col-span-2">
        <input type="checkbox" name="featured" defaultChecked={post?.featured ?? false} className="h-4 w-4 accent-cyan" />
        <span className="text-sm text-muted">Destacar no carrossel da página inicial</span>
      </label>
      <div className="md:col-span-2">
        <label className="block">
          <span className="field-label">Imagem de capa</span>
          <input name="cover" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className={field} />
        </label>
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="mt-3 h-32 w-48 rounded border border-white/10 object-cover" />
        )}
      </div>
      {state.error && <p className="text-sm text-red-400 md:col-span-2" role="alert">{state.error}</p>}
      <div className="md:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "A guardar…" : "Guardar notícia"}
        </button>
      </div>
    </form>
  );
}
