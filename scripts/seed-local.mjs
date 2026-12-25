import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  fs
    .readFileSync(".env.local", "utf8")
    .split(/\n/)
    .filter((line) => line.includes("=") && !line.trim().startsWith("#"))
    .map((line) => {
      const index = line.indexOf("=");
      return [line.slice(0, index), line.slice(index + 1).trim().replace(/^["']|["']$/g, "")];
    }),
);

const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const EMAIL = "admin@flyone.local";
const PASSWORD = "Flyone2026!";

async function ensureUser() {
  const { data: listed, error: listError } = await db.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (listError) throw listError;
  const existing = listed.users.find((user) => user.email?.toLowerCase() === EMAIL);
  if (existing) {
    await db.auth.admin.updateUserById(existing.id, { password: PASSWORD, email_confirm: true });
    return existing.id;
  }
  const { data, error } = await db.auth.admin.createUser({
    email: EMAIL,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { display_name: "Administrador FLYONE" },
  });
  if (error || !data.user) throw error ?? new Error("createUser failed");
  return data.user.id;
}

async function ensureProfile(userId, role, playerId = null) {
  const { data: existing } = await db
    .from("account_profiles")
    .select("id")
    .eq("user_id", userId)
    .eq("role", role)
    .maybeSingle();
  if (existing) return existing.id;
  const { data, error } = await db
    .from("account_profiles")
    .insert({
      user_id: userId,
      role,
      display_name: role === "admin" ? "Administrador FLYONE" : role === "coach" ? "Treinador FLYONE" : "Eduardo Soares",
      player_id: playerId,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

async function ensureAttendance(matchId, playerId, status, source = "player", note = "") {
  const { data: existing } = await db
    .from("attendances")
    .select("id")
    .eq("match_id", matchId)
    .eq("player_id", playerId)
    .maybeSingle();
  if (existing) {
    await db.from("attendances").update({ status, source, note }).eq("id", existing.id);
    return;
  }
  const { error } = await db.from("attendances").insert({
    match_id: matchId,
    player_id: playerId,
    status,
    source,
    note,
  });
  if (error) throw error;
}

async function main() {
  const userId = await ensureUser();
  const { data: players, error: playersError } = await db
    .from("players")
    .select("id, num, name")
    .order("num", { ascending: true });
  if (playersError) throw playersError;
  const eduardo = players.find((p) => p.num === 10) ?? players[0];

  await ensureProfile(userId, "admin");
  await ensureProfile(userId, "coach");
  await ensureProfile(userId, "player", eduardo.id);

  // Demo match with a closed deadline (kicks off in 6h, deadline 18h ago) so the public squad is visible.
  let { data: closedMatch } = await db
    .from("matches")
    .select("id")
    .eq("slug", "teste-prazo-limite")
    .maybeSingle();
  if (!closedMatch) {
    const startsAt = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString();
    const { data, error } = await db
      .from("matches")
      .insert({
        slug: "teste-prazo-limite",
        opponent: "Teste Prazo FC",
        venue: "Campo do Kilamba",
        starts_at: startsAt,
        home: true,
        status: "scheduled",
        kind: "friendly",
        summary: "Jogo de teste local com o prazo de confirmações já fechado.",
      })
      .select("id")
      .single();
    if (error) throw error;
    closedMatch = data;
  }

  const confirmedIds = [2, 5, 10, 16];
  for (const num of confirmedIds) {
    const player = players.find((p) => p.num === num);
    if (player) await ensureAttendance(closedMatch.id, player.id, "in", "player");
  }
  const absent = players.find((p) => p.num === 4);
  if (absent) await ensureAttendance(closedMatch.id, absent.id, "out", "player");

  // Attendance for the next demo match (Estrela FC).
  const { data: nextMatch } = await db
    .from("matches")
    .select("id, starts_at")
    .eq("slug", "flyone-vs-estrela-fc")
    .maybeSingle();
  if (nextMatch) {
    for (const num of [2, 5, 10]) {
      const player = players.find((p) => p.num === num);
      if (player) await ensureAttendance(nextMatch.id, player.id, "in", "player");
    }
  }

  // Guest confirmation on the closed match, kept separate from the official squad.
  const { data: guest } = await db
    .from("attendances")
    .select("id")
    .eq("match_id", closedMatch.id)
    .eq("source", "guest")
    .maybeSingle();
  if (!guest) {
    await db.from("attendances").insert({
      match_id: closedMatch.id,
      player_id: null,
      visitor_name: "Convidado Teste",
      visitor_phone: "244900000001",
      status: "in",
      source: "guest",
      note: "Quero participar no treino aberto",
    });
  }

  // Admin WhatsApp destination for notifications (the outbox will surface a clear error without Meta credentials).
  await db.from("site_settings").upsert({
    key: "admin_whatsapp",
    value: "244900000000",
    updated_at: new Date().toISOString(),
  });

  console.log("Conta de teste pronta:");
  console.log(`  email: ${EMAIL}`);
  console.log(`  password: ${PASSWORD}`);
  console.log(`  perfis: admin + coach + player (#${eduardo.num} ${eduardo.name})`);
  console.log("Jogos de demonstração: Estrela FC (futuro) e Teste Prazo FC (prazo fechado).");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
