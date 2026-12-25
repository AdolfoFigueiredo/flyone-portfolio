const LUANDA_TIMEZONE = "Africa/Luanda";
const LUANDA_OFFSET_MINUTES = 60;

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: LUANDA_TIMEZONE,
  }).format(new Date(value));
}

export function formatDateShort(value: string): string {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: LUANDA_TIMEZONE,
  })
    .format(new Date(value))
    .replace(".", "")
    .toUpperCase();
}

export function formatDateNumeric(value: string): string {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: LUANDA_TIMEZONE,
  }).format(new Date(value));
}

export function formatTime(value: string): string {
  return new Intl.DateTimeFormat("pt-PT", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: LUANDA_TIMEZONE,
  }).format(new Date(value));
}

export function formatDateTime(value: string): string {
  return `${formatDate(value)} · ${formatTime(value)}`;
}

/** Converte o valor de <input type="datetime-local"> interpretado em Luanda para ISO UTC. */
export function luandaInputToISO(value: string): string | null {
  if (!value) return null;
  const date = new Date(`${value}:00+01:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Formata um instante ISO para preencher <input type="datetime-local"> em Luanda. */
export function toLuandaInput(value: string | null | undefined): string {
  if (!value) return "";
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return "";
  const shifted = new Date(time + LUANDA_OFFSET_MINUTES * 60_000);
  return shifted.toISOString().slice(0, 16);
}

export function kindLabel(kind: string): string {
  if (kind === "bet") return "Aposta";
  if (kind === "championship") return "Campeonato";
  return "Amigável";
}

export function kindTone(kind: string): string {
  if (kind === "bet") return "bg-amber-400/15 text-amber-300 border-amber-400/30";
  if (kind === "championship") return "bg-cyan/15 text-cyan border-cyan/30";
  return "bg-white/8 text-white/75 border-white/15";
}

export function statusLabel(status: string): string {
  if (status === "finished") return "Resultado";
  if (status === "live") return "Em jogo";
  return "Por jogar";
}

export function requestStatusLabel(status: string): string {
  if (status === "contacted") return "Em contacto";
  if (status === "accepted") return "Aceite";
  if (status === "declined") return "Recusado";
  return "Novo";
}

export function cleanFilename(name: string): string {
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot).toLowerCase() : "";
  return `${slugify(base) || "ficheiro"}-${Date.now()}${ext}`;
}

export function truncate(value: string, length: number): string {
  if (value.length <= length) return value;
  return `${value.slice(0, length).trimEnd()}…`;
}

export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function whatsappNumberToWaMe(value: string): string {
  return value.replace(/[^\d]/g, "");
}
