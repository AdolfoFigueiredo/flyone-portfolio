import "server-only";

import { createHash } from "node:crypto";

import { createAdminClient } from "@/lib/supabase/admin";

/** Limitador simples baseado na base de dados (funciona entre instâncias). */
export async function allowSubmission(
  scope: string,
  identifier: string,
  limit: number,
  windowMinutes: number,
): Promise<boolean> {
  const db = createAdminClient();
  const key = `${scope}:${createHash("sha256").update(identifier).digest("hex").slice(0, 40)}`;
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMinutes * 60_000).toISOString();

  const { data } = await db
    .from("form_throttle")
    .select("key, window_start, count")
    .eq("key", key)
    .maybeSingle();

  if (!data || data.window_start < windowStart) {
    await db
      .from("form_throttle")
      .upsert({ key, window_start: now.toISOString(), count: 1 });
    return true;
  }

  if (Number(data.count) >= limit) return false;
  await db
    .from("form_throttle")
    .update({ count: Number(data.count) + 1 })
    .eq("key", key);
  return true;
}
