import Link from "next/link";

import PostForm from "@/components/PostForm";
import { requirePageContext } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Match } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  await requirePageContext(["admin", "coach"]);
  const db = createAdminClient();
  const { data } = await db.from("matches").select("id, opponent, starts_at").order("starts_at", { ascending: false });
  const matches = (data ?? []) as Pick<Match, "id" | "opponent" | "starts_at">[];

  return (
    <div>
      <Link href="/painel/noticias" className="text-xs uppercase tracking-wider text-cyan hover:underline">← Notícias</Link>
      <h2 className="display-title mt-3 text-3xl text-white">Nova notícia</h2>
      <div className="panel mt-6 p-5 md:p-7">
        <PostForm matches={matches} />
      </div>
    </div>
  );
}
