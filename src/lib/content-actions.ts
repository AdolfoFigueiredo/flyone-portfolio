"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { ForbiddenError, assertStaff, audit, requireApiContext } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { removeFile, uploadFile, uploadOptional } from "@/lib/upload";
import { isSafeHttpUrl, luandaInputToISO, slugify } from "@/lib/utils";
import type { ActionState } from "@/lib/actions";

export type { ActionState };

const text = (formData: FormData, key: string) =>
  String(formData.get(key) ?? "").trim();

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ForbiddenError) return error.message;
  if (error instanceof Error && /duplicate|unique/i.test(error.message)) {
    return "Já existe um registo com esses dados.";
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function revalidateAll() {
  revalidatePath("/", "layout");
}

function nullableNumber(value: string, min: number, max: number): number | null {
  if (!value) return null;
  const number = Number(value);
  return Number.isInteger(number) && number >= min && number <= max ? number : null;
}

async function uniqueSlug(
  table: "posts" | "matches" | "albums",
  base: string,
  excludeId?: string,
): Promise<string> {
  const db = createAdminClient();
  const root = slugify(base) || table.slice(0, -1);
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const candidate = attempt === 0 ? root : `${root}-${attempt + 1}`;
    let query = db.from(table).select("id").eq("slug", candidate);
    if (excludeId) query = query.neq("id", excludeId);
    const { data } = await query.maybeSingle();
    if (!data) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`;
}

/* -------------------------------------------------------------------------- */
/* Notícias                                                                   */
/* -------------------------------------------------------------------------- */

export async function savePost(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  let savedId = "";
  try {
    const context = await assertStaff();
    const id = text(formData, "id");
    const parsed = z
      .object({
        title: z.string().min(3).max(160),
        excerpt: z.string().max(400),
        category: z.string().max(50),
        body: z.string().max(40000),
        status: z.enum(["draft", "published"]),
      })
      .safeParse({
        title: text(formData, "title"),
        excerpt: text(formData, "excerpt"),
        category: text(formData, "category") || "Clube",
        body: text(formData, "body"),
        status: text(formData, "status") === "published" ? "published" : "draft",
      });
    if (!parsed.success) return { error: "Preenche o título e confirma os restantes campos." };

    const db = createAdminClient();
    let existing: { slug: string; cover_path: string; published_at: string | null } | null = null;
    if (id) {
      const { data } = await db
        .from("posts")
        .select("slug, cover_path, published_at")
        .eq("id", id)
        .maybeSingle();
      if (!data) return { error: "Notícia não encontrada." };
      existing = data;
    }

    let coverPath = existing?.cover_path ?? "";
    const uploaded = await uploadOptional(
      formData.get("cover"),
      `posts/${parsed.data.title.slice(0, 30)}`,
    );
    if (uploaded) coverPath = uploaded;

    const slug = existing?.slug ?? (await uniqueSlug("posts", parsed.data.title));
    const rawPublished = text(formData, "published_at");
    let publishedAt: string | null = null;
    if (parsed.data.status === "published") {
      publishedAt =
        (rawPublished ? luandaInputToISO(rawPublished) : null) ??
        existing?.published_at ??
        new Date().toISOString();
    }

    const payload = {
      ...parsed.data,
      slug,
      cover_path: coverPath,
      featured: formData.get("featured") === "on",
      published_at: publishedAt,
      match_id: text(formData, "match_id") || null,
    };

    if (id) {
      const { error } = await db.from("posts").update(payload).eq("id", id);
      if (error) return { error: error.message };
      savedId = id;
      await audit(context, "post.update", "post", id);
    } else {
      const { data, error } = await db
        .from("posts")
        .insert({ ...payload, created_by: context.userId })
        .select("id")
        .single();
      if (error || !data) return { error: error?.message ?? "Não foi possível criar a notícia." };
      savedId = data.id;
      await audit(context, "post.create", "post", savedId);
    }

    revalidateAll();
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível guardar a notícia.") };
  }
  redirect(`/painel/noticias/${savedId}?guardado=1`);
}

export async function deletePost(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const context = await requireApiContext(["admin"]);
    const id = text(formData, "id");
    if (!id) return { error: "Notícia inválida." };
    const db = createAdminClient();
    const { error } = await db.from("posts").delete().eq("id", id);
    if (error) return { error: error.message };
    await audit(context, "post.delete", "post", id);
    revalidateAll();
    return { success: true };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível eliminar a notícia.") };
  }
}

/* -------------------------------------------------------------------------- */
/* Jogos                                                                      */
/* -------------------------------------------------------------------------- */

export async function saveMatch(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  let savedId = "";
  try {
    const context = await assertStaff();
    const id = text(formData, "id");
    const opponent = text(formData, "opponent");
    const startsAt = luandaInputToISO(text(formData, "starts_at"));
    const status = text(formData, "status");
    const kind = text(formData, "kind");
    const homeScore = nullableNumber(text(formData, "home_score"), 0, 99);
    const awayScore = nullableNumber(text(formData, "away_score"), 0, 99);

    if (!opponent || !startsAt) return { error: "Preenche o adversário e a data do jogo." };
    if (!["scheduled", "live", "finished"].includes(status)) return { error: "Estado inválido." };
    if (!["friendly", "bet", "championship"].includes(kind)) return { error: "Tipo de jogo inválido." };
    if (status === "finished" && (homeScore === null || awayScore === null)) {
      return { error: "Indica o resultado final (golos FLYONE e do adversário)." };
    }
    const competition = text(formData, "competition");
    if (kind === "championship" && !competition) {
      return { error: "Indica a competição para jogos de campeonato." };
    }

    const db = createAdminClient();
    let existing: { slug: string; opponent_logo: string; cover_path: string } | null = null;
    if (id) {
      const { data } = await db
        .from("matches")
        .select("slug, opponent_logo, cover_path")
        .eq("id", id)
        .maybeSingle();
      if (!data) return { error: "Jogo não encontrado." };
      existing = data;
    }

    const logo = await uploadOptional(formData.get("opponent_logo"), "matches/logos");
    const cover = await uploadOptional(formData.get("cover"), "matches/covers");

    const slug =
      existing?.slug ??
      (await uniqueSlug("matches", `${opponent}-${startsAt.slice(0, 10)}`));

    const payload = {
      slug,
      opponent,
      opponent_logo: logo ?? existing?.opponent_logo ?? "",
      cover_path: cover ?? existing?.cover_path ?? "",
      venue: text(formData, "venue"),
      starts_at: startsAt,
      home: formData.get("home") === "on",
      status,
      home_score: status === "scheduled" ? null : homeScore,
      away_score: status === "scheduled" ? null : awayScore,
      notes: text(formData, "notes"),
      summary: text(formData, "summary"),
      kind,
      competition: kind === "championship" ? competition : "",
      season: kind === "championship" ? text(formData, "season") : "",
      round: kind === "championship" ? text(formData, "round") : "",
    };

    if (id) {
      const { error } = await db.from("matches").update(payload).eq("id", id);
      if (error) return { error: error.message };
      savedId = id;
      await audit(context, "match.update", "match", id);
    } else {
      const { data, error } = await db
        .from("matches")
        .insert(payload)
        .select("id")
        .single();
      if (error || !data) return { error: error?.message ?? "Não foi possível criar o jogo." };
      savedId = data.id;
      await audit(context, "match.create", "match", savedId);
    }

    await db.from("match_private").upsert({
      match_id: savedId,
      stake_notes: text(formData, "stake_notes"),
      internal_notes: text(formData, "internal_notes"),
    });

    const requestId = text(formData, "request_id");
    if (requestId) {
      await db
        .from("match_requests")
        .update({
          status: "accepted",
          converted_match_id: savedId,
          handled_by: context.userId,
        })
        .eq("id", requestId);
    }

    revalidateAll();
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível guardar o jogo.") };
  }
  redirect(`/painel/jogos/${savedId}?guardado=1`);
}

export async function deleteMatch(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const context = await requireApiContext(["admin"]);
    const id = text(formData, "id");
    if (!id) return { error: "Jogo inválido." };
    const db = createAdminClient();
    const { error } = await db.from("matches").delete().eq("id", id);
    if (error) return { error: error.message };
    await audit(context, "match.delete", "match", id);
    revalidateAll();
    return { success: true };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível eliminar o jogo.") };
  }
}

/* -------------------------------------------------------------------------- */
/* Jogadores                                                                  */
/* -------------------------------------------------------------------------- */

export async function savePlayer(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  let num = 0;
  try {
    const context = await assertStaff();
    const id = text(formData, "id");
    const parsed = z
      .object({
        num: z.coerce.number().int().min(1).max(999),
        name: z.string().min(2).max(80),
        position: z.string().max(60),
        foot: z.string().max(20),
        nationality: z.string().max(50),
        bio: z.string().max(3000),
      })
      .safeParse({
        num: text(formData, "num"),
        name: text(formData, "name"),
        position: text(formData, "position"),
        foot: text(formData, "foot"),
        nationality: text(formData, "nationality"),
        bio: text(formData, "bio"),
      });
    if (!parsed.success) return { error: "Verifica os dados do jogador." };
    num = parsed.data.num;

    const age = nullableNumber(text(formData, "age"), 10, 60);
    if (text(formData, "age") && age === null) return { error: "Idade inválida." };
    const height = nullableNumber(text(formData, "height_cm"), 100, 230);
    if (text(formData, "height_cm") && height === null) return { error: "Altura inválida." };

    const db = createAdminClient();
    let gallery: string[] = [];
    let existingPhoto = "";
    if (id) {
      const { data } = await db
        .from("players")
        .select("gallery, photo")
        .eq("id", id)
        .maybeSingle();
      gallery = (data?.gallery as string[] | undefined) ?? [];
      existingPhoto = data?.photo ?? "";
    }

    const photo = await uploadOptional(formData.get("photo"), `players/${num}`);
    if (photo) gallery = [photo, ...gallery.filter((item) => item !== photo)];

    const files = formData
      .getAll("gallery")
      .filter((item): item is File => item instanceof File && item.size > 0);
    for (const file of files) {
      gallery.push(await uploadFile(file, `players/${num}`));
    }

    const payload = {
      ...parsed.data,
      age,
      height_cm: height,
      photo: photo ?? existingPhoto,
      gallery,
    };

    if (id) {
      const { error } = await db.from("players").update(payload).eq("id", id);
      if (error) return { error: error.message };
      await audit(context, "player.update", "player", id);
    } else {
      const { data, error } = await db.from("players").insert(payload).select("id").single();
      if (error || !data) return { error: error?.message ?? "Não foi possível criar o jogador." };
      await audit(context, "player.create", "player", data.id);
    }

    revalidateAll();
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível guardar o jogador.") };
  }
  redirect(`/painel/jogadores/${num}?guardado=1`);
}

export async function updateOwnPlayerProfile(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const context = await requireApiContext(["player"]);
    const playerId = context.profile.player_id;
    if (!playerId) return { error: "O perfil não está ligado a um jogador." };
    const bio = text(formData, "bio").slice(0, 3000);
    if (bio.length > 3000) return { error: "Biografia demasiado longa." };

    const db = createAdminClient();
    const { data: current } = await db
      .from("players")
      .select("photo, gallery")
      .eq("id", playerId)
      .maybeSingle();
    if (!current) return { error: "Jogador não encontrado." };

    const gallery = (current.gallery as string[] | null) ?? [];
    const photo = await uploadOptional(formData.get("photo"), `players/${playerId}`);
    if (photo) gallery.unshift(photo);

    const { error } = await db
      .from("players")
      .update({
        bio,
        photo: photo ?? current.photo,
        gallery,
      })
      .eq("id", playerId);
    if (error) return { error: error.message };

    await audit(context, "player.self_update", "player", playerId);
    revalidateAll();
    return { success: true, message: "Perfil atualizado." };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível atualizar o perfil.") };
  }
}

export async function deletePlayer(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const context = await requireApiContext(["admin"]);
    const id = text(formData, "id");
    if (!id) return { error: "Jogador inválido." };
    const db = createAdminClient();
    const { error } = await db.from("players").update({ active: false }).eq("id", id);
    if (error) return { error: error.message };
    await audit(context, "player.deactivate", "player", id);
    revalidateAll();
    return { success: true };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível desativar o jogador.") };
  }
}

export async function removeGalleryImage(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await assertStaff();
    const id = text(formData, "id");
    const path = text(formData, "path");
    if (!id || !path) return { error: "Pedido inválido." };

    const db = createAdminClient();
    const { data } = await db
      .from("players")
      .select("gallery, photo")
      .eq("id", id)
      .maybeSingle();
    if (!data) return { error: "Jogador não encontrado." };

    const gallery = ((data.gallery as string[]) ?? []).filter((item) => item !== path);
    const photo = data.photo === path ? "" : data.photo;
    const { error } = await db.from("players").update({ gallery, photo }).eq("id", id);
    if (error) return { error: error.message };
    await removeFile(path);
    revalidateAll();
    return { success: true };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível remover a imagem.") };
  }
}

/* -------------------------------------------------------------------------- */
/* Galeria                                                                    */
/* -------------------------------------------------------------------------- */

export async function saveAlbum(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  let savedId = "";
  try {
    const context = await assertStaff();
    const id = text(formData, "id");
    const title = text(formData, "title");
    if (title.length < 2) return { error: "Indica o título do álbum." };

    const db = createAdminClient();
    let existing: { slug: string; cover_path: string } | null = null;
    if (id) {
      const { data } = await db
        .from("albums")
        .select("slug, cover_path")
        .eq("id", id)
        .maybeSingle();
      if (!data) return { error: "Álbum não encontrado." };
      existing = data;
    }

    const cover = await uploadOptional(formData.get("cover"), "albums/covers");
    const eventDate = text(formData, "event_date");
    const payload = {
      slug: existing?.slug ?? (await uniqueSlug("albums", title)),
      title,
      description: text(formData, "description"),
      event_date: eventDate || null,
      cover_path: cover ?? existing?.cover_path ?? "",
      published: formData.get("published") === "on",
    };

    if (id) {
      const { error } = await db.from("albums").update(payload).eq("id", id);
      if (error) return { error: error.message };
      savedId = id;
      await audit(context, "album.update", "album", id);
    } else {
      const { data, error } = await db
        .from("albums")
        .insert(payload)
        .select("id")
        .single();
      if (error || !data) return { error: error?.message ?? "Não foi possível criar o álbum." };
      savedId = data.id;
      await audit(context, "album.create", "album", savedId);
    }
    revalidateAll();
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível guardar o álbum.") };
  }
  redirect(`/painel/galeria/${savedId}?guardado=1`);
}

export async function addAlbumPhotos(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const context = await assertStaff();
    const albumId = text(formData, "album_id");
    if (!albumId) return { error: "Álbum inválido." };
    const files = formData
      .getAll("photos")
      .filter((item): item is File => item instanceof File && item.size > 0);
    if (files.length === 0) return { error: "Escolhe pelo menos uma foto." };
    if (files.length > 20) return { error: "Máximo de 20 fotos por envio." };

    const db = createAdminClient();
    const { data: last } = await db
      .from("album_photos")
      .select("sort_order")
      .eq("album_id", albumId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    let order = Number(last?.sort_order ?? 0) + 1;

    for (const file of files) {
      const path = await uploadFile(file, `albums/${albumId}`);
      const { error } = await db.from("album_photos").insert({
        album_id: albumId,
        path,
        sort_order: order,
      });
      if (error) return { error: error.message };
      order += 1;
    }

    await audit(context, "album.photos_add", "album", albumId, { count: files.length });
    revalidateAll();
    return { success: true, message: `${files.length} foto(s) adicionada(s).` };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível adicionar as fotos.") };
  }
}

export async function deleteAlbumPhoto(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await assertStaff();
    const id = text(formData, "id");
    if (!id) return { error: "Foto inválida." };
    const db = createAdminClient();
    const { data } = await db.from("album_photos").select("path").eq("id", id).maybeSingle();
    if (!data) return { error: "Foto não encontrada." };
    const { error } = await db.from("album_photos").delete().eq("id", id);
    if (error) return { error: error.message };
    await removeFile(data.path);
    revalidateAll();
    return { success: true };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível remover a foto.") };
  }
}

export async function deleteAlbum(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const context = await requireApiContext(["admin"]);
    const id = text(formData, "id");
    if (!id) return { error: "Álbum inválido." };
    const db = createAdminClient();
    const { data: photos } = await db.from("album_photos").select("path").eq("album_id", id);
    for (const photo of photos ?? []) await removeFile(photo.path);
    const { error } = await db.from("albums").delete().eq("id", id);
    if (error) return { error: error.message };
    await audit(context, "album.delete", "album", id);
    revalidateAll();
    return { success: true };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível eliminar o álbum.") };
  }
}

/* -------------------------------------------------------------------------- */
/* Definições                                                                 */
/* -------------------------------------------------------------------------- */

export async function saveSettings(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const context = await requireApiContext(["admin"]);
    const urlKeys = ["whatsapp", "instagram", "facebook", "youtube", "tiktok"];
    for (const key of urlKeys) {
      const value = text(formData, key);
      if (value && !isSafeHttpUrl(value)) {
        return { error: `O link de ${key} não é um URL válido (usa https://).` };
      }
    }
    const email = text(formData, "contact_email");
    if (email && !z.email().safeParse(email).success) return { error: "Email inválido." };

    const db = createAdminClient();
    const keys = [
      "club_name",
      "club_tagline",
      "hero_text",
      "about_text",
      "history_text",
      "whatsapp",
      "contact_email",
      "admin_whatsapp",
      "instagram",
      "facebook",
      "youtube",
      "tiktok",
      "address",
    ];
    for (const key of keys) {
      const value = key === "admin_whatsapp" ? text(formData, key).replace(/[^\d+]/g, "") : text(formData, key);
      const { error } = await db
        .from("site_settings")
        .upsert({ key, value, updated_at: new Date().toISOString() });
      if (error) return { error: error.message };
    }

    await audit(context, "settings.update", "site_settings");
    revalidateAll();
    return { success: true, message: "Definições guardadas." };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível guardar as definições.") };
  }
}

/* -------------------------------------------------------------------------- */
/* Membros e perfis                                                           */
/* -------------------------------------------------------------------------- */

export async function saveMember(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  let createdUserId = "";
  try {
    const context = await requireApiContext(["admin"]);
    const name = text(formData, "display_name");
    const email = text(formData, "email").toLowerCase();
    const password = String(formData.get("password") ?? "");
    const isAdmin = formData.get("role_admin") === "on";
    const isCoach = formData.get("role_coach") === "on";
    const playerId = text(formData, "player_id");

    if (name.length < 2) return { error: "Indica o nome do membro." };
    if (!z.email().safeParse(email).success) return { error: "Email inválido." };
    if (password.length < 8) return { error: "A palavra-passe deve ter pelo menos 8 caracteres." };
    if (!isAdmin && !isCoach && !playerId) {
      return { error: "Escolhe pelo menos um perfil: admin, treinador ou jogador." };
    }

    const db = createAdminClient();
    if (playerId) {
      const { data: existingPlayerProfile } = await db
        .from("account_profiles")
        .select("id")
        .eq("player_id", playerId)
        .maybeSingle();
      if (existingPlayerProfile) return { error: "Este jogador já tem uma conta associada." };
    }

    const { data: created, error: createError } = await db.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: name },
    });
    if (createError || !created.user) {
      return { error: createError?.message ?? "Não foi possível criar a conta." };
    }
    createdUserId = created.user.id;

    const profiles: { user_id: string; role: string; display_name: string; player_id?: string }[] = [];
    if (isAdmin) profiles.push({ user_id: createdUserId, role: "admin", display_name: name });
    if (isCoach) profiles.push({ user_id: createdUserId, role: "coach", display_name: name });
    if (playerId) {
      profiles.push({
        user_id: createdUserId,
        role: "player",
        display_name: name,
        player_id: playerId,
      });
    }

    const { error: profileError } = await db.from("account_profiles").insert(profiles);
    if (profileError) {
      await db.auth.admin.deleteUser(createdUserId);
      return { error: profileError.message };
    }

    await audit(context, "member.create", "user", createdUserId, { email, profiles: profiles.map((p) => p.role) });
    revalidatePath("/painel/membros");
    return {
      success: true,
      message: `Conta criada para ${email}. Entrega a palavra-passe por um canal seguro.`,
    };
  } catch (error) {
    if (createdUserId) {
      try {
        await createAdminClient().auth.admin.deleteUser(createdUserId);
      } catch {
        // ignore cleanup failure
      }
    }
    return { error: errorMessage(error, "Não foi possível criar o membro.") };
  }
}

export async function removeAccountProfile(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const context = await requireApiContext(["admin"]);
    const profileId = text(formData, "id");
    if (!profileId) return { error: "Perfil inválido." };
    const db = createAdminClient();
    const { data: target } = await db
      .from("account_profiles")
      .select("*")
      .eq("id", profileId)
      .maybeSingle();
    if (!target) return { error: "Perfil não encontrado." };
    if (target.id === context.profile.id) {
      return { error: "Não podes remover o perfil que estás a usar neste momento." };
    }
    if (target.role === "admin") {
      const { count } = await db
        .from("account_profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "admin")
        .eq("active", true);
      if ((count ?? 0) <= 1) return { error: "Tem de existir pelo menos um administrador." };
    }

    const { error } = await db.from("account_profiles").delete().eq("id", profileId);
    if (error) return { error: error.message };

    const { count: remaining } = await db
      .from("account_profiles")
      .select("id", { count: "exact", head: true })
      .eq("user_id", target.user_id);
    if ((remaining ?? 0) === 0) {
      await db.auth.admin.deleteUser(target.user_id);
    }

    await audit(context, "member.profile_remove", "user", target.user_id, { role: target.role });
    revalidatePath("/painel/membros");
    return { success: true, message: "Perfil removido." };
  } catch (error) {
    return { error: errorMessage(error, "Não foi possível remover o perfil.") };
  }
}
