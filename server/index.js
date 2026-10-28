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
} from "./db.js";
import { authMiddleware, login } from "./auth.js";
import {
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

app.use(cors());
app.use(express.json({ limit: "6mb" }));
app.use("/uploads", express.static(UPLOADS_DIR));

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

app.get("/api/health", asyncHandler(async (_req, res) => {
  await getPool().then((p) => p.query("SELECT 1"));
  res.json({ ok: true, service: "sirat-api", database: "mysql" });
}));

app.post(
  "/api/auth/login",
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
  asyncHandler(async (req, res) => {
    const meta = saveShare(req.body || {});
    const origin = requestOrigin(req);
    res.status(201).json({
      id: meta.id,
      url: `${origin}/share/${meta.id}`,
      imageUrl: `${origin}/uploads/${meta.id}.png`,
    });
  })
);

app.get("/share/:id", (req, res) => {
  const share = getShare(req.params.id);
  if (!share) return res.status(404).send("Share not found");
  res.type("html").send(renderSharePage(share.meta, requestOrigin(req)));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Server error" });
});

app.listen(PORT, () => {
  console.log(`Sirat API running on http://localhost:${PORT} (MySQL)`);
});
