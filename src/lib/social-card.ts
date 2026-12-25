export type SocialFormatId = "square" | "portrait" | "story" | "landscape";

export type SocialFormatDef = {
  id: SocialFormatId;
  label: string;
  hint: string;
  width: number;
  height: number;
};

export const SOCIAL_FORMATS: SocialFormatDef[] = [
  { id: "square", label: "Quadrado", hint: "1080 × 1080 · Feed", width: 1080, height: 1080 },
  { id: "portrait", label: "Retrato", hint: "1080 × 1350 · 4:5", width: 1080, height: 1350 },
  { id: "story", label: "Story", hint: "1080 × 1920 · 9:16", width: 1080, height: 1920 },
  { id: "landscape", label: "Paisagem", hint: "1200 × 630 · Link", width: 1200, height: 630 },
];

export type SocialCardContent = {
  title: string;
  excerpt: string;
  category: string;
  dateLabel: string;
  siteLabel: string;
};

export type SocialCardAssets = {
  cover: HTMLImageElement | null;
  logo: HTMLImageElement | null;
};

export type SocialCardFonts = {
  display: string;
  body: string;
};

export const SOCIAL_COLORS = {
  bg: "#030916",
  bg2: "#061426",
  cyan: "#48dcff",
  blue: "#0b6cff",
  white: "#f2f7ff",
  muted: "#93a8c8",
};

type LetterSpacedContext = CanvasRenderingContext2D & { letterSpacing?: string };

export function setLetterSpacing(ctx: CanvasRenderingContext2D, value: string) {
  (ctx as LetterSpacedContext).letterSpacing = value;
}

export function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  allowEllipsis: boolean,
): { lines: string[]; truncated: boolean } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { lines: [], truncated: false };

  const lines: string[] = [];
  let index = 0;
  while (index < words.length && lines.length < maxLines) {
    let current = words[index++];
    while (index < words.length) {
      const candidate = `${current} ${words[index]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
        index += 1;
      } else {
        break;
      }
    }
    lines.push(current);
  }

  let truncated = index < words.length;
  if (truncated && allowEllipsis && lines.length > 0) {
    const lastIndex = lines.length - 1;
    let last = lines[lastIndex];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1).trimEnd();
    }
    lines[lastIndex] = `${last}…`;
    truncated = true;
  }
  return { lines, truncated };
}

export function fitTitle(
  ctx: CanvasRenderingContext2D,
  text: string,
  options: {
    maxWidth: number;
    maxLines: number;
    maxSize: number;
    minSize: number;
    family: string;
    lineHeightRatio?: number;
  },
) {
  const ratio = options.lineHeightRatio ?? 1.06;
  let chosen:
    | { lines: string[]; size: number; lineHeight: number; truncated: boolean }
    | null = null;

  for (let size = options.maxSize; size >= options.minSize; size -= 2) {
    ctx.font = `700 ${size}px ${options.family}`;
    setLetterSpacing(ctx, "0px");
    const wrapped = wrapText(ctx, text, options.maxWidth, options.maxLines, false);
    const fits = wrapped.lines.every((line) => ctx.measureText(line).width <= options.maxWidth);
    if (!wrapped.truncated && wrapped.lines.length <= options.maxLines && fits) {
      chosen = {
        lines: wrapped.lines,
        size,
        lineHeight: Math.round(size * ratio),
        truncated: false,
      };
      break;
    }
  }

  if (!chosen) {
    const size = options.minSize;
    ctx.font = `700 ${size}px ${options.family}`;
    setLetterSpacing(ctx, "0px");
    const wrapped = wrapText(ctx, text, options.maxWidth, options.maxLines, true);
    chosen = {
      lines: wrapped.lines,
      size,
      lineHeight: Math.round(size * ratio),
      truncated: wrapped.truncated,
    };
  }
  return chosen;
}

export function paintBaseBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  logo: HTMLImageElement | null,
) {
  ctx.fillStyle = SOCIAL_COLORS.bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.84, h * 0.12, 0, w * 0.84, h * 0.12, Math.max(w, h) * 0.72);
  glow.addColorStop(0, "rgba(72, 220, 255, 0.30)");
  glow.addColorStop(0.38, "rgba(11, 108, 255, 0.20)");
  glow.addColorStop(1, "rgba(3, 9, 22, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const glow2 = ctx.createRadialGradient(w * 0.08, h * 0.92, 0, w * 0.08, h * 0.92, Math.max(w, h) * 0.55);
  glow2.addColorStop(0, "rgba(11, 108, 255, 0.18)");
  glow2.addColorStop(1, "rgba(3, 9, 22, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, w, h);

  // Diagonal speed lines for the brand's visual identity.
  ctx.save();
  ctx.strokeStyle = "rgba(72, 220, 255, 0.10)";
  ctx.lineWidth = Math.max(1, w * 0.0018);
  const step = w * 0.075;
  for (let i = -4; i < 16; i += 1) {
    const x = i * step;
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x + h * 0.52, 0);
    ctx.stroke();
  }
  ctx.restore();

  if (logo) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.55;
    const markH = Math.min(h * 0.5, w * 0.56);
    const markW = markH * (745 / 560);
    ctx.drawImage(logo, 320, 255, 745, 560, w - markW * 0.78, h * 0.14, markW, markH);
    ctx.restore();
  }
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  if (!imgW || !imgH) return;
  const scale = Math.max(w / imgW, h / imgH);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (imgW - sw) / 2;
  const sy = (imgH - sh) * 0.42;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function paintFullBleedCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  overlayStart: number,
) {
  drawImageCover(ctx, img, 0, 0, w, h);

  const topGradient = ctx.createLinearGradient(0, 0, 0, h * 0.26);
  topGradient.addColorStop(0, "rgba(3, 9, 22, 0.78)");
  topGradient.addColorStop(0.5, "rgba(3, 9, 22, 0.32)");
  topGradient.addColorStop(1, "rgba(3, 9, 22, 0)");
  ctx.fillStyle = topGradient;
  ctx.fillRect(0, 0, w, h * 0.26);

  const bottomGradient = ctx.createLinearGradient(0, h * overlayStart, 0, h);
  bottomGradient.addColorStop(0, "rgba(3, 9, 22, 0)");
  bottomGradient.addColorStop(0.5, "rgba(3, 9, 22, 0.74)");
  bottomGradient.addColorStop(0.8, "rgba(3, 9, 22, 0.96)");
  bottomGradient.addColorStop(1, "rgba(3, 9, 22, 1)");
  ctx.fillStyle = bottomGradient;
  ctx.fillRect(0, h * overlayStart, w, h * (1 - overlayStart));
}

function paintLandscapeCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.6, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, h);
  ctx.lineTo(w * 0.5, h);
  ctx.closePath();
  ctx.clip();
  drawImageCover(ctx, img, 0, 0, w, h);
  ctx.restore();

  const fade = ctx.createLinearGradient(w * 0.44, 0, w * 0.74, 0);
  fade.addColorStop(0, "rgba(3, 9, 22, 1)");
  fade.addColorStop(0.45, "rgba(3, 9, 22, 0.86)");
  fade.addColorStop(1, "rgba(3, 9, 22, 0)");
  ctx.fillStyle = fade;
  ctx.fillRect(w * 0.44, 0, w * 0.3, h);

  const vignette = ctx.createLinearGradient(0, h * 0.68, 0, h);
  vignette.addColorStop(0, "rgba(3, 9, 22, 0)");
  vignette.addColorStop(1, "rgba(3, 9, 22, 0.6)");
  ctx.fillStyle = vignette;
  ctx.fillRect(w * 0.5, h * 0.68, w * 0.5, h * 0.32);
}

export function drawBrand(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement | null,
  x: number,
  y: number,
  scale: number,
  fonts: SocialCardFonts,
) {
  const tileW = 74 * scale;
  const tileH = 58 * scale;
  const radius = 12 * scale;

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
  ctx.shadowBlur = 16 * scale;
  ctx.shadowOffsetY = 3 * scale;

  roundedRect(ctx, x, y, tileW, tileH, radius);
  ctx.fillStyle = "#071226";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  if (logo) {
    ctx.save();
    roundedRect(ctx, x, y, tileW, tileH, radius);
    ctx.clip();
    ctx.drawImage(logo, 312, 250, 760, 570, x, y, tileW, tileH);
    ctx.restore();
  }

  roundedRect(ctx, x + 0.75, y + 0.75, tileW - 1.5, tileH - 1.5, radius);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const textX = x + tileW + 15 * scale;
  const textY = y + 1.5 * scale;
  const titleSize = 39 * scale;
  ctx.font = `700 ${titleSize}px ${fonts.display}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  setLetterSpacing(ctx, `${2.2 * scale}px`);
  ctx.fillStyle = SOCIAL_COLORS.white;
  ctx.fillText("FLY", textX, textY);
  const flyWidth = ctx.measureText("FLY").width;
  ctx.fillStyle = SOCIAL_COLORS.cyan;
  ctx.fillText("ONE", textX + flyWidth, textY);

  ctx.font = `600 ${11.5 * scale}px ${fonts.body}`;
  setLetterSpacing(ctx, `${3.1 * scale}px`);
  ctx.fillStyle = "rgba(147, 168, 200, 0.96)";
  ctx.fillText("FUTEBOL 7", textX + 1.5 * scale, textY + titleSize * 0.98);
  setLetterSpacing(ctx, "0px");
  ctx.restore();
}

function drawBadge(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  align: "left" | "right",
  scale: number,
  fonts: SocialCardFonts,
) {
  const text = label.trim();
  if (!text) return;
  const fontSize = 19 * scale;
  ctx.save();
  ctx.font = `600 ${fontSize}px ${fonts.display}`;
  setLetterSpacing(ctx, `${2 * scale}px`);
  const upper = text.toLocaleUpperCase("pt-PT");
  const textWidth = ctx.measureText(upper).width;
  const padX = 18 * scale;
  const boxW = textWidth + padX * 2;
  const boxH = 40 * scale;
  const boxX = align === "right" ? x - boxW : x;

  roundedRect(ctx, boxX, y, boxW, boxH, 8 * scale);
  ctx.fillStyle = "rgba(4, 16, 36, 0.74)";
  ctx.fill();
  ctx.strokeStyle = "rgba(72, 220, 255, 0.65)";
  ctx.lineWidth = 1.5 * scale;
  ctx.stroke();

  ctx.fillStyle = SOCIAL_COLORS.cyan;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(upper, boxX + padX, y + boxH / 2 + 1 * scale);
  setLetterSpacing(ctx, "0px");
  ctx.restore();
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  content: SocialCardContent,
  x: number,
  width: number,
  top: number,
  fontSize: number,
  scale: number,
  fonts: SocialCardFonts,
) {
  ctx.save();
  ctx.font = `600 ${fontSize}px ${fonts.body}`;
  ctx.textBaseline = "top";
  setLetterSpacing(ctx, `${1.5 * scale}px`);
  ctx.fillStyle = "rgba(242, 247, 255, 0.72)";
  ctx.textAlign = "left";
  ctx.fillText(content.dateLabel.toLocaleUpperCase("pt-PT"), x, top);
  ctx.fillStyle = SOCIAL_COLORS.cyan;
  ctx.textAlign = "right";
  ctx.fillText(content.siteLabel, x + width, top);
  setLetterSpacing(ctx, "0px");
  ctx.restore();
}

type FullBleedConfig = {
  overlayStart: number;
  padX: number;
  brandY: number;
  brandScale: number;
  badgeY: number;
  badgeScale: number;
  contentBottom: number;
  footerSize: number;
  titleMaxSize: number;
  titleMinSize: number;
  titleMaxLines: number;
  titleLineRatio: number;
  excerptSize: number;
  excerptLineHeight: number;
  excerptMaxLines: number;
  titleGap: number;
  footerGap: number;
};

function drawFullBleedCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  content: SocialCardContent,
  assets: SocialCardAssets,
  fonts: SocialCardFonts,
  config: FullBleedConfig,
) {
  if (assets.cover) {
    paintFullBleedCover(ctx, assets.cover, w, h, config.overlayStart);
  } else {
    paintBaseBackground(ctx, w, h, assets.logo);
  }

  const contentWidth = w - config.padX * 2;
  drawBrand(ctx, assets.logo, config.padX, config.brandY, config.brandScale, fonts);
  drawBadge(
    ctx,
    content.category,
    w - config.padX,
    config.badgeY,
    "right",
    config.badgeScale,
    fonts,
  );

  const footerTop = config.contentBottom - Math.round(config.footerSize * 1.25);
  drawFooter(
    ctx,
    content,
    config.padX,
    contentWidth,
    footerTop,
    config.footerSize,
    config.footerSize / 20,
    fonts,
  );

  let cursorBottom = footerTop - config.footerGap;
  if (content.excerpt) {
    ctx.save();
    ctx.font = `400 ${config.excerptSize}px ${fonts.body}`;
    setLetterSpacing(ctx, "0px");
    const { lines } = wrapText(ctx, content.excerpt, contentWidth, config.excerptMaxLines, true);
    const blockHeight = lines.length * config.excerptLineHeight;
    const excerptTop = cursorBottom - blockHeight;
    ctx.fillStyle = "rgba(212, 226, 245, 0.92)";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    lines.forEach((line, index) => {
      ctx.fillText(line, config.padX, excerptTop + index * config.excerptLineHeight);
    });
    ctx.restore();
    cursorBottom = excerptTop;
  }

  const title = fitTitle(ctx, content.title.toLocaleUpperCase("pt-PT"), {
    maxWidth: contentWidth,
    maxLines: config.titleMaxLines,
    maxSize: config.titleMaxSize,
    minSize: config.titleMinSize,
    family: fonts.display,
    lineHeightRatio: config.titleLineRatio,
  });
  const titleHeight = title.lines.length * title.lineHeight;
  const titleTop = cursorBottom - config.titleGap - titleHeight;

  ctx.save();
  ctx.font = `700 ${title.size}px ${fonts.display}`;
  setLetterSpacing(ctx, "0px");
  ctx.fillStyle = SOCIAL_COLORS.white;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 4;
  title.lines.forEach((line, index) => {
    ctx.fillText(line, config.padX, titleTop + index * title.lineHeight);
  });
  ctx.restore();

  ctx.fillStyle = SOCIAL_COLORS.cyan;
  ctx.fillRect(config.padX, titleTop - 27, 78, 5);
}

function drawLandscapeCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  content: SocialCardContent,
  assets: SocialCardAssets,
  fonts: SocialCardFonts,
) {
  paintBaseBackground(ctx, w, h, assets.logo);
  if (assets.cover) paintLandscapeCover(ctx, assets.cover, w, h);

  const padX = 64;
  const contentWidth = Math.round(w * 0.505);
  drawBrand(ctx, assets.logo, padX, 42, 0.82, fonts);
  drawBadge(ctx, content.category, padX, 126, "left", 0.88, fonts);

  ctx.fillStyle = SOCIAL_COLORS.cyan;
  ctx.fillRect(padX, 178, 64, 4);

  const title = fitTitle(ctx, content.title.toLocaleUpperCase("pt-PT"), {
    maxWidth: contentWidth,
    maxLines: 3,
    maxSize: 64,
    minSize: 34,
    family: fonts.display,
    lineHeightRatio: 1.05,
  });
  const titleTop = 200;
  const titleHeight = title.lines.length * title.lineHeight;

  ctx.save();
  ctx.font = `700 ${title.size}px ${fonts.display}`;
  setLetterSpacing(ctx, "0px");
  ctx.fillStyle = SOCIAL_COLORS.white;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 3;
  title.lines.forEach((line, index) => {
    ctx.fillText(line, padX, titleTop + index * title.lineHeight);
  });
  ctx.restore();

  if (content.excerpt) {
    ctx.save();
    ctx.font = `400 21px ${fonts.body}`;
    setLetterSpacing(ctx, "0px");
    const { lines } = wrapText(ctx, content.excerpt, contentWidth, 2, true);
    const excerptTop = titleTop + titleHeight + 22;
    ctx.fillStyle = "rgba(212, 226, 245, 0.9)";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    lines.forEach((line, index) => {
      ctx.fillText(line, padX, excerptTop + index * 31);
    });
    ctx.restore();
  }

  const footerSize = 16;
  const footerTop = h - 54 - Math.round(footerSize * 1.25);
  drawFooter(ctx, content, padX, contentWidth, footerTop, footerSize, 0.8, fonts);
}

export function drawSocialCard(
  ctx: CanvasRenderingContext2D,
  format: SocialFormatDef,
  content: SocialCardContent,
  assets: SocialCardAssets,
  fonts: SocialCardFonts,
) {
  ctx.save();
  ctx.clearRect(0, 0, format.width, format.height);

  if (format.id === "square") {
    drawFullBleedCard(ctx, format.width, format.height, content, assets, fonts, {
      overlayStart: 0.36,
      padX: 72,
      brandY: 48,
      brandScale: 0.9,
      badgeY: 54,
      badgeScale: 0.95,
      contentBottom: 1028,
      footerSize: 19,
      titleMaxSize: 86,
      titleMinSize: 50,
      titleMaxLines: 3,
      titleLineRatio: 1.04,
      excerptSize: 26,
      excerptLineHeight: 37,
      excerptMaxLines: 2,
      titleGap: 30,
      footerGap: 28,
    });
  } else if (format.id === "portrait") {
    drawFullBleedCard(ctx, format.width, format.height, content, assets, fonts, {
      overlayStart: 0.38,
      padX: 72,
      brandY: 60,
      brandScale: 0.95,
      badgeY: 66,
      badgeScale: 1,
      contentBottom: 1274,
      footerSize: 20,
      titleMaxSize: 94,
      titleMinSize: 54,
      titleMaxLines: 4,
      titleLineRatio: 1.05,
      excerptSize: 28,
      excerptLineHeight: 40,
      excerptMaxLines: 3,
      titleGap: 32,
      footerGap: 30,
    });
  } else if (format.id === "story") {
    drawFullBleedCard(ctx, format.width, format.height, content, assets, fonts, {
      overlayStart: 0.4,
      padX: 76,
      brandY: 110,
      brandScale: 1.02,
      badgeY: 118,
      badgeScale: 1.05,
      contentBottom: 1716,
      footerSize: 22,
      titleMaxSize: 108,
      titleMinSize: 58,
      titleMaxLines: 5,
      titleLineRatio: 1.04,
      excerptSize: 31,
      excerptLineHeight: 45,
      excerptMaxLines: 3,
      titleGap: 36,
      footerGap: 34,
    });
  } else {
    drawLandscapeCard(ctx, format.width, format.height, content, assets, fonts);
  }

  ctx.restore();
}


