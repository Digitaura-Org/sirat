/**
 * Generate brand PWA icons (emerald rounded square + crescent).
 * Uses only Node built-ins (zlib).
 */
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "..", "public", "icons");
mkdirSync(outDir, { recursive: true });

const EMERALD = [43, 107, 79, 255];
const EMERALD_DARK = [26, 84, 62, 255];
const CREAM = [248, 245, 240, 255];
const GOLD = [201, 148, 46, 255];

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = c & 1 ? (0xedb88320 ^ (c >>> 1)) : c >>> 1;
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function writePng(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const o = rowStart + 1 + x * 4;
      raw[o] = rgba[i];
      raw[o + 1] = rgba[i + 1];
      raw[o + 2] = rgba[i + 2];
      raw[o + 3] = rgba[i + 3];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function setPixel(rgba, size, x, y, color) {
  if (x < 0 || y < 0 || x >= size || y >= size) return;
  const i = (y * size + x) * 4;
  rgba[i] = color[0];
  rgba[i + 1] = color[1];
  rgba[i + 2] = color[2];
  rgba[i + 3] = color[3];
}

function fillCircle(rgba, size, cx, cy, r, color, { cut } = {}) {
  const r2 = r * r;
  const y0 = Math.max(0, Math.floor(cy - r));
  const y1 = Math.min(size - 1, Math.ceil(cy + r));
  const x0 = Math.max(0, Math.floor(cx - r));
  const x1 = Math.min(size - 1, Math.ceil(cx + r));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy > r2) continue;
      if (cut) {
        const cdx = x - cut.cx;
        const cdy = y - cut.cy;
        if (cdx * cdx + cdy * cdy <= cut.r * cut.r) continue;
      }
      setPixel(rgba, size, x, y, color);
    }
  }
}

function fillStar(rgba, size, cx, cy, outerR, color) {
  const innerR = outerR * 0.4;
  const points = [];
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    points.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
  }
  // Rasterize via even-odd scan for small star
  const minY = Math.floor(cy - outerR);
  const maxY = Math.ceil(cy + outerR);
  const minX = Math.floor(cx - outerR);
  const maxX = Math.ceil(cx + outerR);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i];
        const [xj, yj] = points[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
          inside = !inside;
        }
      }
      if (inside) setPixel(rgba, size, x, y, color);
    }
  }
}

function roundedRectMask(size, pad, radius) {
  const mask = new Uint8Array(size * size);
  const x0 = pad;
  const y0 = pad;
  const x1 = size - pad - 1;
  const y1 = size - pad - 1;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x < x0 || x > x1 || y < y0 || y > y1) {
        mask[y * size + x] = 0;
        continue;
      }
      const inTL = x < x0 + radius && y < y0 + radius;
      const inTR = x > x1 - radius && y < y0 + radius;
      const inBL = x < x0 + radius && y > y1 - radius;
      const inBR = x > x1 - radius && y > y1 - radius;
      if (!(inTL || inTR || inBL || inBR)) {
        mask[y * size + x] = 1;
        continue;
      }
      const cx = inTL || inBL ? x0 + radius : x1 - radius;
      const cy = inTL || inTR ? y0 + radius : y1 - radius;
      const dx = x - cx;
      const dy = y - cy;
      mask[y * size + x] = dx * dx + dy * dy <= radius * radius ? 1 : 0;
    }
  }
  return mask;
}

function makeIcon(size, { maskable = false } = {}) {
  const rgba = new Uint8Array(size * size * 4);

  // Full-bleed emerald for maskable safe-zone
  for (let i = 0; i < size * size; i++) {
    rgba[i * 4] = EMERALD[0];
    rgba[i * 4 + 1] = EMERALD[1];
    rgba[i * 4 + 2] = EMERALD[2];
    rgba[i * 4 + 3] = 255;
  }

  const pad = Math.floor(size * (maskable ? 0.18 : 0.08));
  const radius = Math.floor(size * 0.18);
  const mask = roundedRectMask(size, pad, radius);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!mask[y * size + x]) {
        if (!maskable) {
          const i = (y * size + x) * 4;
          rgba[i + 3] = 0;
        }
        continue;
      }
      const t = y / size;
      setPixel(rgba, size, x, y, [
        Math.round(EMERALD[0] * (1 - t) + EMERALD_DARK[0] * t),
        Math.round(EMERALD[1] * (1 - t) + EMERALD_DARK[1] * t),
        Math.round(EMERALD[2] * (1 - t) + EMERALD_DARK[2] * t),
        255,
      ]);
    }
  }

  // Crescent (outer cream circle minus offset cutout)
  const cx = size * 0.48;
  const cy = size * 0.52;
  const outerR = size * 0.28;
  const cut = { cx: cx + size * 0.1, cy: cy - size * 0.04, r: size * 0.24 };
  fillCircle(rgba, size, cx, cy, outerR, CREAM, { cut });

  // Small gold star
  fillStar(rgba, size, size * 0.68, size * 0.34, size * 0.055, GOLD);

  return writePng(size, rgba);
}

const files = [
  ["pwa-192x192.png", 192, false],
  ["pwa-512x512.png", 512, false],
  ["pwa-512x512-maskable.png", 512, true],
  ["apple-touch-icon.png", 180, false],
];

for (const [name, size, maskable] of files) {
  const buf = makeIcon(size, { maskable });
  writeFileSync(join(outDir, name), buf);
  console.log(`wrote ${name} (${buf.length} bytes)`);
}
