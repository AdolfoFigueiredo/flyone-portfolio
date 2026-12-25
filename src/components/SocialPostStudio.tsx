"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Copy, Download, Link2, Share2 } from "lucide-react";

import { FacebookIcon, WhatsAppIcon, XIcon } from "@/components/SocialIcons";
import {
  drawSocialCard,
  SOCIAL_FORMATS,
  type SocialCardContent,
  type SocialCardFonts,
  type SocialFormatId,
} from "@/lib/social-card";

export type SocialPostStudioProps = {
  postId: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  dateLabel: string;
  postUrl: string;
  siteLabel: string;
  hasCover: boolean;
  isPublished: boolean;
};

function readFonts(): SocialCardFonts {
  if (typeof window === "undefined") {
    return { display: "sans-serif", body: "sans-serif" };
  }
  const style = window.getComputedStyle(document.documentElement);
  return {
    display: style.getPropertyValue("--font-chakra").trim() || '"Chakra Petch", "Arial Narrow", sans-serif',
    body: style.getPropertyValue("--font-inter").trim() || '"Inter", system-ui, sans-serif',
  };
}

async function waitForFonts() {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  try {
    const fonts = readFonts();
    await Promise.all([
      document.fonts.ready,
      document.fonts.load(`700 64px ${fonts.display}`),
      document.fonts.load(`600 20px ${fonts.display}`),
      document.fonts.load(`400 24px ${fonts.body}`),
      document.fonts.load(`600 20px ${fonts.body}`),
    ]);
  } catch {
    // As fontes são opcionais; o cartão continua a ser gerado com fallback.
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

async function copyToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand("copy");
  area.remove();
  if (!copied) throw new Error("copy failed");
}

function buildCaption(title: string, excerpt: string, category: string, postUrl: string) {
  const cleanCategory = category
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "");
  const hashtags = ["#FLYONE", "#Futebol7", "#Luanda"];
  if (cleanCategory) hashtags.push(`#${cleanCategory}`);
  return [title.trim(), excerpt.trim(), hashtags.join(" "), postUrl].filter(Boolean).join("\n\n");
}

export default function SocialPostStudio({
  postId,
  slug,
  title,
  excerpt,
  category,
  dateLabel,
  postUrl,
  siteLabel,
  hasCover,
  isPublished,
}: SocialPostStudioProps) {
  const [formatId, setFormatId] = useState<SocialFormatId>("square");
  const [assetsVersion, setAssetsVersion] = useState(0);
  const [status, setStatus] = useState("");
  const coverRef = useRef<HTMLImageElement | null>(null);
  const logoRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const statusTimer = useRef<number | null>(null);

  const format = useMemo(
    () => SOCIAL_FORMATS.find((item) => item.id === formatId) ?? SOCIAL_FORMATS[0],
    [formatId],
  );
  const content = useMemo<SocialCardContent>(
    () => ({ title, excerpt, category, dateLabel, siteLabel }),
    [title, excerpt, category, dateLabel, siteLabel],
  );
  const defaultCaption = useMemo(
    () => buildCaption(title, excerpt, category, postUrl),
    [title, excerpt, category, postUrl],
  );
  const [caption, setCaption] = useState(defaultCaption);
  const fileName = useMemo(
    () => `flyone-${slug || "noticia"}-${format.id}.png`,
    [slug, format.id],
  );
  const canShare = useSyncExternalStore(
    () => () => {},
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false,
  );

  const announce = useCallback((message: string) => {
    setStatus(message);
    if (statusTimer.current) window.clearTimeout(statusTimer.current);
    statusTimer.current = window.setTimeout(() => setStatus(""), 3200);
  }, []);

  useEffect(
    () => () => {
      if (statusTimer.current) window.clearTimeout(statusTimer.current);
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;
    coverRef.current = null;
    const coverPromise = hasCover
      ? loadImage(`/api/painel/social/cover/${postId}`)
      : Promise.resolve(null);
    Promise.all([coverPromise, loadImage("/logo.png")]).then(([cover, logo]) => {
      if (cancelled) return;
      coverRef.current = cover;
      logoRef.current = logo;
      setAssetsVersion((value) => value + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [hasCover, postId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    (async () => {
      await waitForFonts();
      if (cancelled) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      canvas.width = format.width;
      canvas.height = format.height;
      drawSocialCard(
        ctx,
        format,
        content,
        { cover: coverRef.current, logo: logoRef.current },
        readFonts(),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [format, content, assetsVersion]);

  const getBlob = useCallback(
    () =>
      new Promise<Blob | null>((resolve) => {
        const canvas = canvasRef.current;
        if (!canvas) {
          resolve(null);
          return;
        }
        try {
          canvas.toBlob((blob) => resolve(blob), "image/png");
        } catch {
          resolve(null);
        }
      }),
    [],
  );

  const handleDownload = useCallback(async () => {
    const blob = await getBlob();
    if (!blob) {
      announce("Não foi possível gerar o PNG.");
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    announce("PNG descarregado.");
  }, [announce, fileName, getBlob]);

  const handleNativeShare = useCallback(async () => {
    try {
      const blob = await getBlob();
      if (!blob) return;
      const file = new File([blob], fileName, { type: "image/png" });
      const data: ShareData = { title, text: caption };
      if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        data.files = [file];
      }
      await navigator.share(data);
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        announce("Partilha não disponível neste navegador.");
      }
    }
  }, [announce, caption, fileName, getBlob, title]);

  const handleCopyCaption = useCallback(async () => {
    try {
      await copyToClipboard(caption);
      announce("Legenda copiada.");
    } catch {
      announce("Não foi possível copiar a legenda.");
    }
  }, [announce, caption]);

  const handleCopyLink = useCallback(async () => {
    try {
      await copyToClipboard(postUrl);
      announce("Link copiado.");
    } catch {
      announce("Não foi possível copiar o link.");
    }
  }, [announce, postUrl]);

  const encodedCaption = encodeURIComponent(caption);
  const encodedUrl = encodeURIComponent(postUrl);
  const whatsappHref = `https://wa.me/?text=${encodedCaption}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodedUrl}`;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
      <section className="panel p-4 md:p-6" aria-label="Pré-visualização da publicação">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {SOCIAL_FORMATS.map((item) => {
            const active = item.id === format.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFormatId(item.id)}
                className={`border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? "border-cyan/60 bg-cyan/15 text-cyan"
                    : "border-white/10 bg-white/[0.03] text-muted hover:border-white/25 hover:text-white"
                }`}
              >
                <span className="block font-display text-[0.72rem] font-semibold uppercase tracking-[0.14em]">
                  {item.label}
                </span>
                <span className="mt-0.5 block text-[0.62rem] tracking-wide opacity-80">{item.hint}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-center rounded-xl border border-white/10 bg-[#02060f] p-3 md:p-5">
          <canvas
            ref={canvasRef}
            width={format.width}
            height={format.height}
            aria-label={`Pré-visualização da publicação ${format.label} (${format.width} por ${format.height} píxeis)`}
            className="block h-auto max-h-[68vh] w-auto max-w-full rounded-lg border border-white/10 shadow-[0_25px_80px_rgba(0,0,0,0.55)]"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleDownload} className="btn-primary">
            <Download size={15} /> Descarregar PNG
          </button>
          {canShare && (
            <button type="button" onClick={handleNativeShare} className="btn-outline">
              <Share2 size={15} /> Partilhar
            </button>
          )}
          <span className="text-[0.68rem] uppercase tracking-wider text-muted">
            {format.label} · {format.width}×{format.height}px
          </span>
          <span role="status" aria-live="polite" className="text-xs font-semibold text-cyan">
            {status}
          </span>
        </div>
        {!isPublished && (
          <p className="mt-4 border border-amber-400/25 bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-200">
            Esta notícia ainda está em rascunho. Podes preparar e descarregar a publicação, mas o
            link só fica disponível depois de a publicares.
          </p>
        )}
      </section>

      <aside className="space-y-4">
        <div className="panel p-5">
          <label htmlFor="social-caption" className="field-label">
            Legenda sugerida
          </label>
          <textarea
            id="social-caption"
            rows={11}
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            className="field mt-2 min-h-[13rem] resize-y text-sm leading-relaxed"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={handleCopyCaption} className="btn-outline !px-3 !py-2 !text-[0.66rem]">
              <Copy size={13} /> Copiar legenda
            </button>
            <button type="button" onClick={handleCopyLink} className="btn-outline !px-3 !py-2 !text-[0.66rem]">
              <Link2 size={13} /> Copiar link
            </button>
          </div>
        </div>

        <div className="panel p-5">
          <h3 className="font-display text-sm uppercase tracking-[0.16em] text-cyan">Partilhar link</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Abre a rede social com a legenda ou o link prontos. Para a imagem, descarrega o PNG e
            publica-o na tua conta.
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline !px-2 !py-2 !text-[0.62rem]"
            >
              <WhatsAppIcon size={14} /> WhatsApp
            </a>
            <a
              href={facebookHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline !px-2 !py-2 !text-[0.62rem]"
            >
              <FacebookIcon size={14} /> Facebook
            </a>
            <a
              href={xHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline !px-2 !py-2 !text-[0.62rem]"
            >
              <XIcon size={13} /> X
            </a>
          </div>
        </div>

        <div className="panel p-5">
          <h3 className="font-display text-sm uppercase tracking-[0.16em] text-cyan">Como publicar</h3>
          <ol className="mt-2 space-y-2 text-xs leading-relaxed text-muted">
            <li>
              <strong className="text-white">1.</strong> Escolhe o formato indicado para a rede
              social.
            </li>
            <li>
              <strong className="text-white">2.</strong> Descarrega o PNG ou usa a partilha nativa
              no telemóvel.
            </li>
            <li>
              <strong className="text-white">3.</strong> Copia a legenda, cola na publicação e
              anexa a imagem.
            </li>
          </ol>
        </div>
      </aside>
    </div>
  );
}
