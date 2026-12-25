import { ForbiddenError, requireApiContext } from "@/lib/auth";
import { mediaUrl } from "@/lib/public";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const MAX_BYTES = 12 * 1024 * 1024;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireApiContext(["admin", "coach"]);
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return new Response("Sem autorização", { status: 403 });
    }
    return new Response("Erro de autenticação", { status: 500 });
  }

  const { id } = await params;
  const db = createAdminClient();
  const { data } = await db.from("posts").select("cover_path").eq("id", id).maybeSingle();
  const path = (data?.cover_path as string | null | undefined) ?? "";
  const resolved = mediaUrl(path);
  if (!resolved) return new Response("Sem imagem", { status: 404 });

  try {
    const origin = new URL(request.url).origin;
    const target = new URL(resolved, origin);
    if (target.protocol !== "http:" && target.protocol !== "https:") {
      return new Response("Imagem inválida", { status: 400 });
    }
    const upstream = await fetch(target, {
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!upstream.ok) return new Response("Imagem indisponível", { status: 404 });
    const contentType = upstream.headers.get("content-type") ?? "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return new Response("Formato inválido", { status: 415 });
    }
    const buffer = await upstream.arrayBuffer();
    if (buffer.byteLength > MAX_BYTES) {
      return new Response("Imagem demasiado grande", { status: 413 });
    }
    return new Response(buffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(buffer.byteLength),
        "Cache-Control": "private, max-age=120",
      },
    });
  } catch {
    return new Response("Imagem indisponível", { status: 404 });
  }
}
