import { NextResponse } from "next/server";

import { buildIcs } from "@/lib/calendar";
import { getMatchBySlug } from "@/lib/data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const match = await getMatchBySlug(slug);
  if (!match) return NextResponse.json({ error: "Jogo não encontrado." }, { status: 404 });

  return new NextResponse(buildIcs(match), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="flyone-${match.slug}.ics"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
