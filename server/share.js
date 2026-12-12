import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.join(__dirname, "uploads");
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function cleanupOldShares() {
  ensureUploadsDir();
  const now = Date.now();
  for (const file of fs.readdirSync(UPLOADS_DIR)) {
    const full = path.join(UPLOADS_DIR, file);
    try {
      const stat = fs.statSync(full);
      // Only prune top-level share artifacts (not module image folders)
      if (!stat.isFile()) continue;
      if (now - stat.mtimeMs > MAX_AGE_MS) fs.unlinkSync(full);
    } catch {
      // ignore
    }
  }
}

const MODULE_UPLOADS_DIR = path.join(UPLOADS_DIR, "modules");

export function ensureModuleUploadsDir() {
  ensureUploadsDir();
  if (!fs.existsSync(MODULE_UPLOADS_DIR)) fs.mkdirSync(MODULE_UPLOADS_DIR, { recursive: true });
}

/** Save a data-URL / base64 image for a homepage module tile. Returns public URL path. */
export function saveModuleImage(moduleKey, dataUrl) {
  ensureModuleUploadsDir();
  const key = String(moduleKey || "")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 40);
  if (!key) throw new HttpError(400, "Module key required");

  const match = String(dataUrl || "").match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
  if (!match) throw new HttpError(400, "Invalid image data");

  const ext = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length) throw new HttpError(400, "Empty image");
  if (buffer.length > 4 * 1024 * 1024) throw new HttpError(413, "Image too large (max 4MB)");

  const filename = `${key}-${Date.now()}.${ext}`;
  fs.writeFileSync(path.join(MODULE_UPLOADS_DIR, filename), buffer);
  return `/uploads/modules/${filename}`;
}

const MAX_SHARE_BYTES = 2 * 1024 * 1024;
const SHARE_ID = /^[a-f0-9]{16}$/;

/** Error with an HTTP status the API error handler passes through. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function detectImageType(buffer) {
  if (buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "jpeg";
  return null;
}

const clip = (v, n) => String(v || "").slice(0, n);

export function saveShare({ imageBase64, caption, arabic, translation, surahName, ayahNumber }) {
  ensureUploadsDir();
  const raw = String(imageBase64 || "").replace(/^data:image\/(png|jpeg);base64,/, "");
  if (!raw) throw new HttpError(400, "Image required");
  if (raw.length > Math.ceil((MAX_SHARE_BYTES * 4) / 3) + 4) throw new HttpError(413, "Image too large (max 2MB)");

  const buffer = Buffer.from(raw, "base64");
  if (!buffer.length) throw new HttpError(400, "Image required");
  if (buffer.length > MAX_SHARE_BYTES) throw new HttpError(413, "Image too large (max 2MB)");
  if (detectImageType(buffer) !== "png") throw new HttpError(415, "Image must be a PNG");

  const ayah = Number(ayahNumber);
  const id = randomUUID().replace(/-/g, "").slice(0, 16);
  fs.writeFileSync(path.join(UPLOADS_DIR, `${id}.png`), buffer);
  const meta = {
    id,
    caption: clip(caption, 300),
    arabic: clip(arabic, 4000),
    translation: clip(translation, 4000),
    surahName: clip(surahName, 80),
    ayahNumber: Number.isInteger(ayah) && ayah > 0 && ayah < 300 ? ayah : null,
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(UPLOADS_DIR, `${id}.json`), JSON.stringify(meta, null, 2));
  return meta;
}

export function getShare(id) {
  if (!SHARE_ID.test(String(id || ""))) return null;
  const metaPath = path.join(UPLOADS_DIR, `${id}.json`);
  const imagePath = path.join(UPLOADS_DIR, `${id}.png`);
  if (!fs.existsSync(metaPath) || !fs.existsSync(imagePath)) return null;
  return {
    meta: JSON.parse(fs.readFileSync(metaPath, "utf-8")),
    imagePath,
  };
}

export function renderSharePage(meta, origin) {
  const title = meta.surahName
    ? `${meta.surahName}, Ayah ${meta.ayahNumber} — Sirat`
    : `Quran Ayah — Sirat`;
  const description = meta.translation || meta.caption || meta.arabic || "Shared from Sirat";
  // Served by the API without a file extension, so no static-file rule in the web server can shadow it.
  const imageUrl = `${origin}/api/share/${meta.id}/image`;
  const pageUrl = `${origin}/share/${meta.id}`;
  const safe = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safe(title)}</title>
  <meta name="description" content="${safe(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Sirat" />
  <meta property="og:title" content="${safe(title)}" />
  <meta property="og:description" content="${safe(description)}" />
  <meta property="og:image" content="${safe(imageUrl)}" />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:url" content="${safe(pageUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safe(title)}" />
  <meta name="twitter:description" content="${safe(description)}" />
  <meta name="twitter:image" content="${safe(imageUrl)}" />
  <style>
    body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center;
      font-family: system-ui, sans-serif; background:#f7f3eb; color:#1b4332; padding:24px; }
    .card { max-width:560px; width:100%; text-align:center; }
    img { width:100%; border-radius:16px; box-shadow:0 12px 40px rgba(27,67,50,.15); }
    h1 { font-size:1.25rem; margin:1.25rem 0 .5rem; }
    p { color:#5c6b62; line-height:1.5; }
    a { color:#2d6a4f; font-weight:600; }
  </style>
</head>
<body>
  <div class="card">
    <img src="/api/share/${safe(meta.id)}/image" alt="${safe(title)}" />
    <h1>${safe(title)}</h1>
    ${meta.arabic ? `<p lang="ar" dir="rtl" style="font-size:1.4rem;color:#1b4332">${safe(meta.arabic)}</p>` : ""}
    ${meta.translation ? `<p>${safe(meta.translation)}</p>` : ""}
    <p><a href="/">Open Sirat</a></p>
  </div>
</body>
</html>`;
}
