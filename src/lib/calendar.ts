import type { Match } from "@/lib/types";

function compactUtc(value: Date): string {
  return value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function matchTitle(match: Match, clubName = "FLYONE"): string {
  return match.home
    ? `${clubName} vs ${match.opponent}`
    : `${match.opponent} vs ${clubName}`;
}

export function googleCalendarUrl(match: Match, clubName = "FLYONE"): string {
  const start = new Date(match.starts_at);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: matchTitle(match, clubName),
    dates: `${compactUtc(start)}/${compactUtc(end)}`,
    details: match.summary || "Jogo da FLYONE Futebol 7",
    location: match.venue || "Local a definir",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function outlookCalendarUrl(match: Match, clubName = "FLYONE"): string {
  const start = new Date(match.starts_at);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: matchTitle(match, clubName),
    startdt: start.toISOString(),
    enddt: end.toISOString(),
    location: match.venue || "Local a definir",
    body: match.summary || "Jogo da FLYONE Futebol 7",
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}

function escapeIcs(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export function buildIcs(match: Match, clubName = "FLYONE"): string {
  const start = new Date(match.starts_at);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FLYONE//Futebol 7//PT",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${match.id}@flyone`,
    `DTSTAMP:${compactUtc(new Date())}`,
    `DTSTART:${compactUtc(start)}`,
    `DTEND:${compactUtc(end)}`,
    `SUMMARY:${escapeIcs(matchTitle(match, clubName))}`,
    `LOCATION:${escapeIcs(match.venue || "Local a definir")}`,
    `DESCRIPTION:${escapeIcs(match.summary || "Jogo da FLYONE Futebol 7")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
