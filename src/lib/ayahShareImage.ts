export interface AyahShareOptions {
  arabic: string;
  translation?: string;
  surahName?: string;
  ayahNumber: number;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  rtl = false
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  // For RTL, canvas drawText with direction rtl handles glyph order;
  // keep line order top-to-bottom as wrapped.
  void rtl;
  return lines.length ? lines : [""];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const r = size / 2;
  const grad = ctx.createLinearGradient(x, y, x + size, y + size);
  grad.addColorStop(0, "#2d6a4f");
  grad.addColorStop(1, "#1b4332");
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, x, y, size, size, size * 0.28);
  ctx.fill();

  ctx.fillStyle = "#f7f3eb";
  ctx.font = `700 ${Math.round(size * 0.55)}px "Amiri", "Scheherazade New", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "rtl";
  ctx.fillText("س", x + r, y + r + size * 0.04);
}

async function waitForFonts() {
  if (document.fonts?.ready) {
    try {
      await document.fonts.load('700 48px "Amiri"');
      await document.fonts.load('600 28px "Plus Jakarta Sans"');
      await document.fonts.ready;
    } catch {
      // continue with fallback fonts
    }
  }
}

export async function createAyahShareImage(options: AyahShareOptions): Promise<Blob> {
  await waitForFonts();

  const width = 1080;
  const padding = 72;
  const contentWidth = width - padding * 2;

  // Measure height first with an offscreen canvas
  const measure = document.createElement("canvas").getContext("2d")!;
  measure.font = '700 52px "Amiri", "Scheherazade New", serif';
  const arabicLines = wrapText(measure, options.arabic, contentWidth, true);
  measure.font = '400 28px "Plus Jakarta Sans", system-ui, sans-serif';
  const translationLines = options.translation
    ? wrapText(measure, options.translation, contentWidth)
    : [];

  const headerH = 120;
  const arabicLineH = 78;
  const translationLineH = 42;
  const footerH = 100;
  const gap = 36;

  const height =
    padding +
    headerH +
    gap +
    arabicLines.length * arabicLineH +
    (translationLines.length ? gap + translationLines.length * translationLineH : 0) +
    gap +
    footerH +
    padding;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.max(height, 720);
  const ctx = canvas.getContext("2d")!;

  // Background
  const bg = ctx.createLinearGradient(0, 0, width, canvas.height);
  bg.addColorStop(0, "#f7f3eb");
  bg.addColorStop(0.5, "#f0e8d8");
  bg.addColorStop(1, "#e8dfcb");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, canvas.height);

  // Soft pattern accents
  ctx.fillStyle = "rgba(45, 106, 79, 0.04)";
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc((i * 160) % width, (i * 220) % canvas.height, 80 + (i % 3) * 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // Card panel
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.strokeStyle = "rgba(45, 106, 79, 0.12)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 40, 40, width - 80, canvas.height - 80, 28);
  ctx.fill();
  ctx.stroke();

  // Top gold accent line
  const accent = ctx.createLinearGradient(padding, 0, width - padding, 0);
  accent.addColorStop(0, "transparent");
  accent.addColorStop(0.2, "#d4a017");
  accent.addColorStop(0.8, "#d4a017");
  accent.addColorStop(1, "transparent");
  ctx.fillStyle = accent;
  ctx.fillRect(padding, 56, contentWidth, 3);

  let y = padding + 24;

  // Logo + brand
  drawLogo(ctx, padding, y, 64);
  ctx.direction = "ltr";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#1b4332";
  ctx.font = '700 36px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("Sirat", padding + 80, y + 32);
  ctx.fillStyle = "#8a7355";
  ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("Path of Knowledge", padding + 80, y + 58);

  y += headerH + gap;

  // Arabic ayah
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  ctx.fillStyle = "#14261c";
  ctx.font = '700 52px "Amiri", "Scheherazade New", serif';
  for (const line of arabicLines) {
    ctx.fillText(line, width / 2, y);
    y += arabicLineH;
  }

  // Translation
  if (translationLines.length) {
    y += gap * 0.4;
    ctx.direction = "ltr";
    ctx.fillStyle = "#5c6b62";
    ctx.font = '400 28px "Plus Jakarta Sans", system-ui, sans-serif';
    for (const line of translationLines) {
      ctx.fillText(line, width / 2, y);
      y += translationLineH;
    }
  }

  // Reference
  y += gap;
  ctx.direction = "ltr";
  ctx.fillStyle = "#d4a017";
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  const ref = options.surahName
    ? `— ${options.surahName}, Ayah ${options.ayahNumber}`
    : `— Ayah ${options.ayahNumber}`;
  ctx.fillText(ref, width / 2, y);

  // Footer brand mark
  ctx.fillStyle = "rgba(45, 106, 79, 0.55)";
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("sirat · Islamic Education", width / 2, canvas.height - padding);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Failed to create image"))),
      "image/png",
      1
    );
  });
}

export function getAyahCaption(options: AyahShareOptions): string {
  return options.surahName
    ? `${options.surahName}, Ayah ${options.ayahNumber} — via Sirat`
    : `Ayah ${options.ayahNumber} — via Sirat`;
}

/** Message body that carries the verse itself, so it reads without opening the link. */
export function getAyahShareText(options: AyahShareOptions, maxLength = Infinity): string {
  const ref = options.surahName
    ? `${options.surahName} ${options.ayahNumber}`
    : `Ayah ${options.ayahNumber}`;
  const parts = [options.arabic?.trim(), options.translation?.trim() ? `"${options.translation.trim()}"` : ""]
    .filter(Boolean) as string[];
  let text = [...parts, `— ${ref}`].join("\n\n");
  if (text.length > maxLength) {
    // Short platforms (X): keep the translation, or the Arabic if there is none.
    const one = options.translation?.trim() ? `"${options.translation.trim()}"` : options.arabic?.trim() || "";
    const room = Math.max(0, maxLength - ref.length - 6);
    text = `${one.length > room ? `${one.slice(0, room - 1)}…` : one}\n\n— ${ref}`;
  }
  return text;
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(blob);
  });
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function publishAyahShare(
  options: AyahShareOptions,
  imageDataUrl: string
): Promise<{ id: string; url: string; imageUrl: string }> {
  const res = await fetch("/api/share", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      imageBase64: imageDataUrl,
      caption: getAyahCaption(options),
      arabic: options.arabic,
      translation: options.translation || "",
      surahName: options.surahName || "",
      ayahNumber: options.ayahNumber,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Failed to publish share");
  }
  const data = await res.json();
  // Prefer the frontend origin so links work through the Vite proxy
  const origin = window.location.origin;
  return {
    id: data.id,
    url: `${origin}/share/${data.id}`,
    imageUrl: `${origin}/api/share/${data.id}/image`,
  };
}

export async function shareAyahAsImage(options: AyahShareOptions): Promise<"shared" | "downloaded"> {
  const blob = await createAyahShareImage(options);
  const fileName = `sirat-ayah-${options.ayahNumber}.png`;
  const file = new File([blob], fileName, { type: "image/png" });
  const caption = getAyahCaption(options);

  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({
      files: [file],
      title: "Sirat — Quran Ayah",
      text: caption,
    });
    return "shared";
  }

  downloadBlob(blob, fileName);
  return "downloaded";
}
