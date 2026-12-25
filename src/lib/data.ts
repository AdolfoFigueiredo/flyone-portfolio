import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type {
  Album,
  AlbumPhoto,
  Match,
  MatchKind,
  Player,
  Post,
  SiteSettings,
} from "@/lib/types";

export type { Match, Player } from "@/lib/types";

export const defaultSettings: SiteSettings = {
  club_name: "FLYONE",
  club_tagline: "Futebol 7",
  hero_text:
    "Velocidade, união e ambição. Uma equipa feita para voar em cada jogo.",
  about_text:
    "A FLYONE é uma equipa de Futebol 7 movida pela velocidade, pela união do grupo e pela ambição de crescer a cada jogo.",
  history_text:
    "A FLYONE nasceu da vontade de jogar bonito e competir com identidade. Em cada torneio, liga ou amigável, a equipa leva a mesma energia: velocidade, união e ambição.",
  whatsapp: "https://wa.me/244925603763?text=Ol%C3%A1%20FLYONE!",
  contact_email: "flyonefc@gmail.com",
  admin_whatsapp: "",
  instagram: "",
  facebook: "",
  youtube: "",
  tiktok: "",
  address: "Luanda, Angola",
};

export async function getSettings(): Promise<SiteSettings> {
  const db = createAdminClient();
  const { data } = await db.from("site_settings").select("key, value");
  const values: Record<string, unknown> = {};
  for (const row of data ?? []) values[row.key] = row.value;

  const read = (key: keyof SiteSettings) =>
    typeof values[key] === "string" ? String(values[key]) : defaultSettings[key];

  return {
    club_name: read("club_name"),
    club_tagline: read("club_tagline"),
    hero_text: read("hero_text"),
    about_text: read("about_text"),
    history_text: read("history_text"),
    whatsapp: read("whatsapp"),
    contact_email: read("contact_email"),
    admin_whatsapp: read("admin_whatsapp"),
    instagram: read("instagram"),
    facebook: read("facebook"),
    youtube: read("youtube"),
    tiktok: read("tiktok"),
    address: read("address"),
  };
}

export async function getPlayers(): Promise<Player[]> {
  const db = createAdminClient();
  const { data } = await db
    .from("players")
    .select("*")
    .eq("active", true)
    .order("num", { ascending: true });
  return (data ?? []) as Player[];
}

export async function getPlayer(num: number): Promise<Player | null> {
  const db = createAdminClient();
  const { data } = await db
    .from("players")
    .select("*")
    .eq("num", num)
    .eq("active", true)
    .maybeSingle();
  return (data as Player | null) ?? null;
}

export async function getMatches(options?: {
  kind?: MatchKind | "";
  state?: "upcoming" | "results" | "";
}): Promise<Match[]> {
  const db = createAdminClient();
  let query = db.from("matches").select("*");
  if (options?.kind) query = query.eq("kind", options.kind);
  if (options?.state === "results") query = query.eq("status", "finished");
  if (options?.state === "upcoming") query = query.neq("status", "finished");

  const ascending = options?.state === "upcoming";
  const { data } = await query.order("starts_at", { ascending });
  return (data ?? []) as Match[];
}

export async function getNextMatch(): Promise<Match | null> {
  const db = createAdminClient();
  const { data } = await db
    .from("matches")
    .select("*")
    .eq("status", "scheduled")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  return (data as Match | null) ?? null;
}

export async function getResults(limit?: number): Promise<Match[]> {
  const db = createAdminClient();
  let query = db
    .from("matches")
    .select("*")
    .eq("status", "finished")
    .order("starts_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data } = await query;
  return (data ?? []) as Match[];
}

export async function getMatchBySlug(slug: string): Promise<Match | null> {
  const db = createAdminClient();
  const { data } = await db
    .from("matches")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  return (data as Match | null) ?? null;
}

export async function getPosts(limit?: number): Promise<Post[]> {
  const db = createAdminClient();
  let query = db
    .from("posts")
    .select("*")
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data } = await query;
  return (data ?? []) as Post[];
}

export async function getFeaturedPosts(limit = 4): Promise<Post[]> {
  const db = createAdminClient();
  const now = new Date().toISOString();
  const { data } = await db
    .from("posts")
    .select("*")
    .eq("status", "published")
    .lte("published_at", now)
    .order("featured", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as Post[];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const db = createAdminClient();
  const { data } = await db
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .maybeSingle();
  return (data as Post | null) ?? null;
}

export async function getAlbums(limit?: number): Promise<Album[]> {
  const db = createAdminClient();
  let query = db
    .from("albums")
    .select("*")
    .eq("published", true)
    .order("event_date", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data } = await query;
  return (data ?? []) as Album[];
}

export async function getAlbumBySlug(slug: string): Promise<Album | null> {
  const db = createAdminClient();
  const { data } = await db
    .from("albums")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return (data as Album | null) ?? null;
}

export async function getAlbumPhotos(albumId: string): Promise<AlbumPhoto[]> {
  const db = createAdminClient();
  const { data } = await db
    .from("album_photos")
    .select("*")
    .eq("album_id", albumId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  return (data ?? []) as AlbumPhoto[];
}

export function isDeadlinePassed(match: Pick<Match, "rsvp_deadline">, now = new Date()): boolean {
  return new Date(match.rsvp_deadline).getTime() <= now.getTime();
}

/** Indica se o jogo está agendado e ainda não começou. */
export function isMatchUpcoming(match: Pick<Match, "status" | "starts_at">, now = new Date()): boolean {
  return match.status === "scheduled" && new Date(match.starts_at).getTime() > now.getTime();
}

/** Lista pública de convocados. Só é devolvida depois do prazo (ou se o jogo já começou). */
export async function getPublicSquad(match: Match): Promise<Player[]> {
  if (!isDeadlinePassed(match)) return [];
  const db = createAdminClient();
  const { data: rows } = await db
    .from("attendances")
    .select("player_id")
    .eq("match_id", match.id)
    .eq("status", "in")
    .not("player_id", "is", null);
  const ids = Array.from(
    new Set((rows ?? []).map((row) => row.player_id as string).filter(Boolean)),
  );
  if (ids.length === 0) return [];
  const { data: players } = await db
    .from("players")
    .select("*")
    .in("id", ids)
    .eq("active", true)
    .order("num", { ascending: true });
  return (players ?? []) as Player[];
}

export function canSeeSquad(match: Match): boolean {
  return isDeadlinePassed(match);
}
