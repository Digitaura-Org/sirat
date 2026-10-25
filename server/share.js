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
      if (now - stat.mtimeMs > MAX_AGE_MS) fs.unlinkSync(full);
    } catch {
      // ignore
    }
  }
}

export function saveShare({ imageBase64, caption, arabic, translation, surahName, ayahNumber }) {
  ensureUploadsDir();
  const id = randomUUID().replace(/-/g, "").slice(0, 16);
  const raw = String(imageBase64 || "").replace(/^data:image\/\w+;base64,/, "");
  if (!raw) throw new Error("Image required");

  const buffer = Buffer.from(raw, "base64");
  if (buffer.length > 4 * 1024 * 1024) throw new Error("Image too large");

  fs.writeFileSync(path.join(UPLOADS_DIR, `${id}.png`), buffer);
  const meta = {
    id,
    caption: caption || "",
    arabic: arabic || "",
    translation: translation || "",
    surahName: surahName || "",
    ayahNumber: ayahNumber || null,
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(UPLOADS_DIR, `${id}.json`), JSON.stringify(meta, null, 2));
  return meta;
}

export function getShare(id) {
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
  const imageUrl = `${origin}/uploads/${meta.id}.png`;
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
    <img src="/uploads/${safe(meta.id)}.png" alt="${safe(title)}" />
    <h1>${safe(title)}</h1>
    <p>${safe(description)}</p>
    <p><a href="/">Open Sirat</a></p>
  </div>
</body>
</html>`;
}
