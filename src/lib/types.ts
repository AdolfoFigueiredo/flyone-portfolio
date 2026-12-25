export type Role = "admin" | "coach" | "player";
export type MatchKind = "friendly" | "bet" | "championship";
export type MatchStatus = "scheduled" | "live" | "finished";
export type RequestStatus = "new" | "contacted" | "accepted" | "declined";

export type Player = {
  id: string;
  num: number;
  name: string;
  position: string;
  age: number | null;
  foot: string;
  nationality: string;
  height_cm: number | null;
  bio: string;
  photo: string;
  gallery: string[];
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type Match = {
  id: string;
  slug: string;
  opponent: string;
  opponent_logo: string;
  venue: string;
  starts_at: string;
  home: boolean;
  status: MatchStatus;
  home_score: number | null;
  away_score: number | null;
  notes: string;
  summary: string;
  cover_path: string;
  kind: MatchKind;
  competition: string;
  season: string;
  round: string;
  rsvp_deadline: string;
  created_at: string;
  updated_at: string;
};

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_path: string;
  category: string;
  status: "draft" | "published";
  published_at: string | null;
  featured: boolean;
  match_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Album = {
  id: string;
  slug: string;
  title: string;
  description: string;
  event_date: string | null;
  cover_path: string;
  match_id: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type AlbumPhoto = {
  id: string;
  album_id: string;
  path: string;
  caption: string;
  sort_order: number;
  created_at: string;
};

export type MatchRequest = {
  id: string;
  team_name: string;
  contact_name: string;
  phone: string;
  email: string;
  preferred_date: string | null;
  alternative_date: string | null;
  venue: string;
  city: string;
  kind: MatchKind;
  message: string;
  attachment_path: string;
  status: RequestStatus;
  internal_notes: string;
  converted_match_id: string | null;
  handled_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Attendance = {
  id: string;
  match_id: string;
  player_id: string | null;
  visitor_name: string | null;
  visitor_phone: string | null;
  status: "in" | "out";
  source: "player" | "staff" | "guest";
  note: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type AccountProfile = {
  id: string;
  user_id: string;
  role: Role;
  display_name: string;
  player_id: string | null;
  active: boolean;
  created_at: string;
};

export type OutboxItem = {
  id: string;
  event_type: string;
  payload: Record<string, unknown>;
  status: "pending" | "sent" | "failed" | "skipped";
  attempts: number;
  last_error: string;
  created_at: string;
  sent_at: string | null;
};

export type SiteSettings = {
  club_name: string;
  club_tagline: string;
  hero_text: string;
  about_text: string;
  history_text: string;
  whatsapp: string;
  contact_email: string;
  admin_whatsapp: string;
  instagram: string;
  facebook: string;
  youtube: string;
  tiktok: string;
  address: string;
};
