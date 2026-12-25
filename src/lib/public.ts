export function mediaUrl(path: string | null | undefined, bucket = "team"): string | null {
  if (!path) return null;
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("/")) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/${bucket}/${path.replace(/^\/+/, "")}`;
}

/** @deprecated usar mediaUrl */
export const photoUrl = mediaUrl;
