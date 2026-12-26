import express from "express";
import cors from "cors";
import {
  COLLECTIONS,
  getCollection,
  findById,
  createItem,
  updateItem,
  deleteItem,
  getSettings,
  updateSettings,
  getStats,
  getPool,
  getUserByEmail,
  getUserById,
  createUser,
  deleteUser,
  getUserData,
  putUserData,
} from "./db.js";
import { authMiddleware, login, userAuthMiddleware, signUserToken, hashPassword, checkPassword } from "./auth.js";
import {
  HttpError,
  UPLOADS_DIR,
  cleanupOldShares,
  ensureUploadsDir,
  getShare,
  renderSharePage,
  saveModuleImage,
  saveShare,
} from "./share.js";
import "./config.js";

const PORT = process.env.PORT || 4000;
const app = express();

ensureUploadsDir();
cleanupOldShares();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use((_req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "SAMEORIGIN",
  });
  next();
});

// The site calls the API on its own origin. Cross-origin calls are only allowed from
// PUBLIC_URL, CORS_ORIGINS (comma-separated) and local dev servers.
const allowedOrigins = new Set(
  [process.env.PUBLIC_URL, ...(process.env.CORS_ORIGINS || "").split(",")]
    .map((o) => (o || "").trim().replace(/\/$/, ""))
    .filter(Boolean)
);
app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true);
      if (allowedOrigins.has(origin) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return cb(null, true);
      }
      cb(null, false);
    },
  })
);
app.use(express.json({ limit: "6mb" }));
app.use(
  "/uploads",
  express.static(UPLOADS_DIR, {
    maxAge: "7d",
    setHeaders(res) {
      res.set("X-Content-Type-Options", "nosniff");
    },
  })
);

/** Small in-memory fixed-window limiter (one process; enough for a single PM2 instance). */
function rateLimit({ windowMs, max }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [key, v] of hits) if (v.reset <= now) hits.delete(key);
  }, windowMs).unref();
  return (req, res, next) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.reset <= now) {
      entry = { count: 0, reset: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      res.set("Retry-After", String(Math.ceil((entry.reset - now) / 1000)));
      return res.status(429).json({ error: "Too many requests. Try again later." });
    }
    next();
  };
}

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

app.get("/api/health", asyncHandler(async (_req, res) => {
  await getPool().then((p) => p.query("SELECT 1"));
  res.json({ ok: true, service: "sirat-api", database: "mysql" });
}));

app.post(
  "/api/auth/login",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }),
  asyncHandler(async (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password required" });
    }
    const token = await login(username, password);
    if (!token) return res.status(401).json({ error: "Invalid credentials" });
    res.json({ token, username });
  })
);

app.get("/api/auth/me", authMiddleware, (req, res) => {
  res.json({ username: req.admin.username, role: req.admin.role });
});

app.get(
  "/api/settings",
  asyncHandler(async (_req, res) => {
    res.json(await getSettings());
  })
);

app.put(
  "/api/settings",
  authMiddleware,
  asyncHandler(async (req, res) => {
    res.json(await updateSettings(req.body || {}));
  })
);

app.post(
  "/api/upload/module-image",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const { moduleKey, dataUrl } = req.body || {};
    if (!moduleKey || !dataUrl) {
      return res.status(400).json({ error: "moduleKey and dataUrl required" });
    }
    const url = saveModuleImage(moduleKey, dataUrl);
    res.json({ url });
  })
);

app.get(
  "/api/stats",
  authMiddleware,
  asyncHandler(async (_req, res) => {
    res.json(await getStats());
  })
);

app.get(
  "/api/content/:collection",
  asyncHandler(async (req, res) => {
    const { collection } = req.params;
    if (!COLLECTIONS.includes(collection)) {
      return res.status(404).json({ error: "Unknown collection" });
    }
    const items = await getCollection(collection, req.query.category);
    res.json(items);
  })
);

app.get(
  "/api/content/:collection/:id",
  asyncHandler(async (req, res) => {
    const { collection, id } = req.params;
    if (!COLLECTIONS.includes(collection)) {
      return res.status(404).json({ error: "Unknown collection" });
    }
    const item = await findById(collection, id);
    if (!item) return res.status(404).json({ error: "Not found" });
    res.json(item);
  })
);

app.post(
  "/api/content/:collection",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const { collection } = req.params;
    if (!COLLECTIONS.includes(collection)) {
      return res.status(404).json({ error: "Unknown collection" });
    }
    const item = await createItem(collection, req.body || {});
    res.status(201).json(item);
  })
);

app.put(
  "/api/content/:collection/:id",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const { collection, id } = req.params;
    if (!COLLECTIONS.includes(collection)) {
      return res.status(404).json({ error: "Unknown collection" });
    }
    const item = await updateItem(collection, id, req.body || {});
    if (!item) return res.status(404).json({ error: "Not found" });
    res.json(item);
  })
);

app.delete(
  "/api/content/:collection/:id",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const { collection, id } = req.params;
    if (!COLLECTIONS.includes(collection)) {
      return res.status(404).json({ error: "Unknown collection" });
    }
    const ok = await deleteItem(collection, id);
    if (!ok) return res.status(404).json({ error: "Not found" });
    res.json({ success: true });
  })
);

function requestOrigin(req) {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, "");
  const forwarded = req.get("x-forwarded-host");
  const proto = req.get("x-forwarded-proto") || req.protocol || "http";
  const host = forwarded || req.get("host");
  return `${proto}://${host}`;
}

app.post(
  "/api/share",
  rateLimit({ windowMs: 10 * 60 * 1000, max: 15 }),
  asyncHandler(async (req, res) => {
    const meta = saveShare(req.body || {});
    const origin = requestOrigin(req);
    res.status(201).json({
      id: meta.id,
      url: `${origin}/share/${meta.id}`,
      imageUrl: `${origin}/api/share/${meta.id}/image`,
    });
  })
);

// Share image without a file extension: web-server rules for *.png cannot shadow it.
app.get("/api/share/:id/image", (req, res) => {
  const share = getShare(req.params.id);
  if (!share) return res.status(404).json({ error: "Share not found" });
  res.set("Cache-Control", "public, max-age=604800, immutable");
  res.type("png").sendFile(share.imagePath);
});

app.get("/share/:id", (req, res) => {
  const share = getShare(req.params.id);
  if (!share) return res.status(404).type("html").send("<!DOCTYPE html><title>Share not found — Sirat</title><p>This share has expired or does not exist. <a href=\"/\">Open Sirat</a></p>");
  res.set("Content-Security-Policy", "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'");
  res.type("html").send(renderSharePage(share.meta, requestOrigin(req)));
});


/* ---------- User accounts (optional, for syncing personal data) ---------- */

// Only these items can be synced; each must stay small.
const SYNC_KEYS = new Set([
  "sirat-ayah-bookmarks",
  "sirat-bookmarks",
  "sirat-reading-progress",
  "sirat-khatmah-plan",
  "sirat-hifz",
  "sirat-tracker",
  "sirat-adhan-settings",
  "sirat-names-memorized",
  "sirat-notes",
  "sirat-ramadan-tracker",
  "sirat-ramadan-quran-goal",
  "sirat-tasbih-history",
  "sirat-tasbih-targets",
  "sirat-radio-favorites",
  "sirat-saved-books",
  "sirat-prayer-settings",
  "daily-challenge-progress",
]);
const MAX_ITEM_BYTES = 256 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publicUser = (u) => ({ id: u.id, email: u.email, displayName: u.displayName || null });

app.post(
  "/api/user/register",
  rateLimit({ windowMs: 60 * 60 * 1000, max: 10 }),
  asyncHandler(async (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const displayName = String(req.body?.displayName || "").trim().slice(0, 120);
    if (!EMAIL_RE.test(email) || email.length > 255) return res.status(400).json({ error: "Enter a valid email address." });
    if (password.length < 8 || password.length > 200) {
      return res.status(400).json({ error: "Use a password of at least 8 characters." });
    }
    if (await getUserByEmail(email)) return res.status(409).json({ error: "An account with this email already exists." });
    const user = await createUser({ email, passwordHash: await hashPassword(password), displayName });
    res.status(201).json({ token: signUserToken(user), user: publicUser(user) });
  })
);

app.post(
  "/api/user/login",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }),
  asyncHandler(async (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const user = email && password ? await getUserByEmail(email) : null;
    if (!user || !(await checkPassword(password, user.passwordHash))) {
      return res.status(401).json({ error: "Email or password is incorrect." });
    }
    res.json({ token: signUserToken(user), user: publicUser(user) });
  })
);

app.get(
  "/api/user/me",
  userAuthMiddleware,
  asyncHandler(async (req, res) => {
    const user = await getUserById(req.user.sub);
    if (!user) return res.status(401).json({ error: "Account not found" });
    res.json({ user: publicUser(user) });
  })
);

app.delete(
  "/api/user/me",
  userAuthMiddleware,
  asyncHandler(async (req, res) => {
    await deleteUser(req.user.sub);
    res.json({ ok: true });
  })
);

app.get(
  "/api/user/data",
  userAuthMiddleware,
  asyncHandler(async (req, res) => {
    res.json({ items: await getUserData(req.user.sub) });
  })
);

app.put(
  "/api/user/data",
  userAuthMiddleware,
  asyncHandler(async (req, res) => {
    const items = req.body?.items;
    if (!items || typeof items !== "object" || Array.isArray(items)) {
      return res.status(400).json({ error: "items object required" });
    }
    const clean = {};
    for (const [key, entry] of Object.entries(items)) {
      if (!SYNC_KEYS.has(key)) continue;
      const updatedAt = Number(entry?.updatedAt);
      if (!Number.isFinite(updatedAt) || updatedAt <= 0) continue;
      if (Buffer.byteLength(JSON.stringify(entry?.value ?? null)) > MAX_ITEM_BYTES) {
        return res.status(413).json({ error: `${key} is too large to sync` });
      }
      // Don't accept timestamps from the future (bad device clocks would win every merge).
      clean[key] = { value: entry.value ?? null, updatedAt: Math.min(updatedAt, Date.now() + 60_000) };
    }
    res.json({ items: await putUserData(req.user.sub, clean) });
  })
);


/* ---------- Quran audio passthrough (for offline downloads) ---------- */
// The audio CDN sends no CORS headers, so the browser can't save files it fetches directly.
// Only Quran ayah files from that CDN are allowed through.
app.get(
  "/api/quran-audio/:bitrate/:edition/:file",
  rateLimit({ windowMs: 10 * 60 * 1000, max: 3000 }),
  asyncHandler(async (req, res) => {
    const { bitrate, edition, file } = req.params;
    if (!/^\d{2,3}$/.test(bitrate) || !/^[a-z]{2}\.[a-z0-9]+$/i.test(edition) || !/^\d{1,4}\.mp3$/.test(file)) {
      return res.status(400).json({ error: "Invalid audio path" });
    }
    const upstream = await fetch(`https://cdn.islamic.network/quran/audio/${bitrate}/${edition}/${file}`);
    if (!upstream.ok || !upstream.body) return res.status(upstream.status || 502).json({ error: "Audio unavailable" });
    res.set("Content-Type", "audio/mpeg");
    res.set("Cache-Control", "public, max-age=604800, immutable");
    const len = upstream.headers.get("content-length");
    if (len) res.set("Content-Length", len);
    const { Readable } = await import("stream");
    Readable.fromWeb(upstream.body).pipe(res);
  })
);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, _req, res, _next) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err?.type === "entity.too.large") return res.status(413).json({ error: "Request too large" });
  if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

app.listen(PORT, () => {
  console.log(`Sirat API running on http://localhost:${PORT} (MySQL)`);
});
