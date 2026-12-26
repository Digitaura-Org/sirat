import mysql from "mysql2/promise";
import { randomUUID } from "crypto";
import { dbConfig } from "./config.js";

let pool = null;

export const COLLECTIONS = [
  "scholars",
  "blogPosts",
  "books",
  "videos",
  "adhkar",
  "dailyKnowledge",
  "islamicEvents",
  "tasbihPresets",
  "forumPosts",
];

const TABLE_MAP = {
  scholars: "scholars",
  blogPosts: "blog_posts",
  books: "books",
  videos: "videos",
  adhkar: "adhkar",
  dailyKnowledge: "daily_knowledge",
  islamicEvents: "islamic_events",
  tasbihPresets: "tasbih_presets",
  forumPosts: "forum_posts",
};

function parseJson(value, fallback = null) {
  if (value == null) return fallback;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function toIso(value) {
  if (!value) return undefined;
  return new Date(value).toISOString();
}

const serializers = {
  scholars: (row) => ({
    id: row.id,
    name: row.name,
    era: row.era,
    eraAr: row.era_ar,
    title: row.title,
    titleAr: row.title_ar,
    arabic: row.arabic,
    bio: row.bio,
    bioAr: row.bio_ar,
    contributions: parseJson(row.contributions, []),
    contributionsAr: parseJson(row.contributions_ar, []),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
  blogPosts: (row) => ({
    id: row.id,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    category: row.category,
    date: row.date,
    readTime: row.read_time,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
  books: (row) => ({
    id: row.id,
    title: row.title,
    titleAr: row.title_ar,
    author: row.author,
    authorAr: row.author_ar,
    category: row.category,
    categoryAr: row.category_ar,
    description: row.description,
    descriptionAr: row.description_ar,
    pages: row.pages,
    language: row.language,
    pdfUrl: row.pdf_url,
    coverColor: row.cover_color,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
  videos: (row) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    duration: row.duration,
    views: row.views,
    thumbnail: row.thumbnail,
    featured: Boolean(row.featured),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
  adhkar: (row) => ({
    id: row.id,
    category: row.category,
    arabic: row.arabic,
    transliteration: row.transliteration,
    translation: row.translation,
    repeat: row.repeat,
    reference: row.reference,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
  dailyKnowledge: (row) => ({
    id: row.id,
    category: row.category,
    text: row.text,
    arabic: row.arabic,
    source: row.source,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
  islamicEvents: (row) => ({
    id: row.id,
    name: row.name,
    nameAr: row.name_ar,
    description: row.description,
    month: row.month,
    day: row.day,
    color: row.color,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
  tasbihPresets: (row) => ({
    id: row.id,
    arabic: row.arabic,
    transliteration: row.transliteration,
    translation: row.translation,
    defaultTarget: row.default_target,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
  forumPosts: (row) => ({
    id: row.id,
    title: row.title,
    titleAr: row.title_ar,
    body: row.body,
    bodyAr: row.body_ar,
    category: row.category,
    tags: parseJson(row.tags, []),
    author: row.author,
    authorAr: row.author_ar,
    date: row.date,
    upvotes: Number(row.upvotes) || 0,
    answers: parseJson(row.answers, []),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  }),
};

function withSort(payload, data) {
  return {
    ...payload,
    sort_order: Number(data.sortOrder ?? data.sort_order ?? 0) || 0,
  };
}

function toDbPayload(collection, data, id) {
  switch (collection) {
    case "scholars":
      return withSort(
        {
          id,
          name: data.name ?? "",
          era: data.era ?? null,
          era_ar: data.eraAr ?? null,
          title: data.title ?? null,
          title_ar: data.titleAr ?? null,
          arabic: data.arabic ?? null,
          bio: data.bio ?? null,
          bio_ar: data.bioAr ?? null,
          contributions: JSON.stringify(data.contributions ?? []),
          contributions_ar: JSON.stringify(data.contributionsAr ?? []),
        },
        data
      );
    case "blogPosts":
      return withSort(
        {
          id,
          title: data.title ?? "",
          excerpt: data.excerpt ?? null,
          body: data.body ?? null,
          category: data.category ?? null,
          date: data.date ?? null,
          read_time: data.readTime ?? null,
        },
        data
      );
    case "books":
      return withSort(
        {
          id,
          title: data.title ?? "",
          title_ar: data.titleAr ?? null,
          author: data.author ?? null,
          author_ar: data.authorAr ?? null,
          category: data.category ?? null,
          category_ar: data.categoryAr ?? null,
          description: data.description ?? null,
          description_ar: data.descriptionAr ?? null,
          pages: Number(data.pages) || 0,
          language: data.language ?? null,
          pdf_url: data.pdfUrl ?? null,
          cover_color: data.coverColor ?? null,
        },
        data
      );
    case "videos":
      return withSort(
        {
          id,
          title: data.title ?? "",
          category: data.category ?? null,
          duration: data.duration ?? null,
          views: data.views ?? null,
          thumbnail: data.thumbnail ?? null,
          featured: data.featured ? 1 : 0,
        },
        data
      );
    case "adhkar":
      return withSort(
        {
          id,
          category: data.category ?? "morning",
          arabic: data.arabic ?? "",
          transliteration: data.transliteration ?? null,
          translation: data.translation ?? null,
          repeat: Number(data.repeat) || 1,
          reference: data.reference ?? null,
        },
        data
      );
    case "dailyKnowledge":
      return withSort(
        {
          id,
          category: data.category ?? null,
          text: data.text ?? "",
          arabic: data.arabic ?? null,
          source: data.source ?? null,
        },
        data
      );
    case "islamicEvents":
      return withSort(
        {
          id,
          name: data.name ?? "",
          name_ar: data.nameAr ?? null,
          description: data.description ?? null,
          month: Number(data.month) || 1,
          day: Number(data.day) || 1,
          color: data.color ?? null,
        },
        data
      );
    case "tasbihPresets":
      return withSort(
        {
          id,
          arabic: data.arabic ?? "",
          transliteration: data.transliteration ?? null,
          translation: data.translation ?? null,
          default_target: Number(data.defaultTarget) || 33,
        },
        data
      );
    case "forumPosts": {
      let answers = data.answers ?? [];
      if (typeof answers === "string") {
        try {
          answers = JSON.parse(answers || "[]");
        } catch {
          answers = [];
        }
      }
      return withSort(
        {
          id,
          title: data.title ?? "",
          title_ar: data.titleAr ?? null,
          body: data.body ?? "",
          body_ar: data.bodyAr ?? null,
          category: data.category ?? "general",
          tags: JSON.stringify(data.tags ?? []),
          author: data.author ?? null,
          author_ar: data.authorAr ?? null,
          date: data.date ?? null,
          upvotes: Number(data.upvotes) || 0,
          answers: JSON.stringify(answers),
        },
        data
      );
    }
    default:
      throw new Error(`Unknown collection: ${collection}`);
  }
}

function tableFor(collection) {
  const table = TABLE_MAP[collection];
  if (!table) throw new Error(`Unknown collection: ${collection}`);
  return table;
}

export async function getPool() {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
  }
  return pool;
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

/** Create pool without selecting a database (for migrate). */
export async function getRootConnection() {
  const { database, ...rest } = dbConfig;
  return mysql.createConnection(rest);
}

export async function getCollection(name, category) {
  const db = await getPool();
  const table = tableFor(name);
  let sql = `SELECT * FROM \`${table}\``;
  const params = {};
  if (category) {
    sql += " WHERE category = :category";
    params.category = category;
  }
  sql += " ORDER BY sort_order ASC, created_at ASC, id ASC";
  const [rows] = await db.execute(sql, params);
  return rows.map(serializers[name]);
}

export async function findById(name, id) {
  const db = await getPool();
  const table = tableFor(name);
  const [rows] = await db.execute(`SELECT * FROM \`${table}\` WHERE id = :id LIMIT 1`, {
    id,
  });
  if (!rows.length) return null;
  return serializers[name](rows[0]);
}

export async function createItem(name, data) {
  const db = await getPool();
  const table = tableFor(name);
  const id = data.id || randomUUID();
  const payload = toDbPayload(name, data, id);
  const columns = Object.keys(payload);
  const placeholders = columns.map((c) => `:${c}`).join(", ");
  await db.execute(
    `INSERT INTO \`${table}\` (${columns.map((c) => `\`${c}\``).join(", ")}) VALUES (${placeholders})`,
    payload
  );
  return findById(name, id);
}

export async function updateItem(name, id, data) {
  const existing = await findById(name, id);
  if (!existing) return null;
  const db = await getPool();
  const table = tableFor(name);
  const merged = { ...existing, ...data, id };
  const payload = toDbPayload(name, merged, id);
  const { id: _id, ...fields } = payload;
  const sets = Object.keys(fields)
    .map((c) => `\`${c}\` = :${c}`)
    .join(", ");
  await db.execute(`UPDATE \`${table}\` SET ${sets} WHERE id = :id`, { ...fields, id });
  return findById(name, id);
}

export async function deleteItem(name, id) {
  const db = await getPool();
  const table = tableFor(name);
  const [result] = await db.execute(`DELETE FROM \`${table}\` WHERE id = :id`, { id });
  return result.affectedRows > 0;
}

export async function getSettings() {
  const db = await getPool();
  const [rows] = await db.execute("SELECT * FROM site_settings WHERE id = 1 LIMIT 1");
  if (!rows.length) {
    return {
      brandName: "Sirat",
      brandTagline: "Path of Knowledge",
      hero: {},
      footer: {},
      moduleImages: {},
    };
  }
  const row = rows[0];
  return {
    brandName: row.brand_name,
    brandTagline: row.brand_tagline,
    hero: parseJson(row.hero, {}),
    footer: parseJson(row.footer, {}),
    moduleImages: parseJson(row.module_images, {}),
  };
}

export async function updateSettings(settings) {
  const current = await getSettings();
  const next = {
    brandName: settings.brandName ?? current.brandName,
    brandTagline: settings.brandTagline ?? current.brandTagline,
    hero: { ...current.hero, ...(settings.hero || {}) },
    footer: { ...current.footer, ...(settings.footer || {}) },
    moduleImages:
      settings.moduleImages !== undefined
        ? { ...(settings.moduleImages || {}) }
        : { ...current.moduleImages },
  };
  const db = await getPool();
  await db.execute(
    `INSERT INTO site_settings (id, brand_name, brand_tagline, hero, footer, module_images)
     VALUES (1, :brand_name, :brand_tagline, :hero, :footer, :module_images)
     ON DUPLICATE KEY UPDATE
       brand_name = VALUES(brand_name),
       brand_tagline = VALUES(brand_tagline),
       hero = VALUES(hero),
       footer = VALUES(footer),
       module_images = VALUES(module_images)`,
    {
      brand_name: next.brandName,
      brand_tagline: next.brandTagline,
      hero: JSON.stringify(next.hero),
      footer: JSON.stringify(next.footer),
      module_images: JSON.stringify(next.moduleImages || {}),
    }
  );
  return getSettings();
}

export async function getStats() {
  const db = await getPool();
  const stats = {};
  for (const name of COLLECTIONS) {
    const table = tableFor(name);
    const [rows] = await db.execute(`SELECT COUNT(*) AS count FROM \`${table}\``);
    stats[name] = Number(rows[0].count);
  }
  return stats;
}

export async function getAdminByUsername(username) {
  const db = await getPool();
  const [rows] = await db.execute(
    "SELECT username, password_hash AS passwordHash FROM admins WHERE username = :username LIMIT 1",
    { username }
  );
  return rows[0] || null;
}

export async function upsertAdmin(username, passwordHash) {
  const db = await getPool();
  await db.execute(
    `INSERT INTO admins (username, password_hash) VALUES (:username, :password_hash)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
    { username, password_hash: passwordHash }
  );
}

export async function clearCollection(name) {
  const db = await getPool();
  const table = tableFor(name);
  await db.execute(`DELETE FROM \`${table}\``);
}

/* ---------- User accounts and synced data ---------- */

export async function getUserByEmail(email) {
  const db = await getPool();
  const [rows] = await db.execute(
    "SELECT id, email, password_hash AS passwordHash, display_name AS displayName FROM users WHERE email = :email LIMIT 1",
    { email }
  );
  return rows[0] || null;
}

export async function getUserById(id) {
  const db = await getPool();
  const [rows] = await db.execute(
    "SELECT id, email, display_name AS displayName, created_at AS createdAt FROM users WHERE id = :id LIMIT 1",
    { id }
  );
  return rows[0] || null;
}

export async function createUser({ email, passwordHash, displayName }) {
  const db = await getPool();
  const id = randomUUID();
  await db.execute(
    "INSERT INTO users (id, email, password_hash, display_name) VALUES (:id, :email, :passwordHash, :displayName)",
    { id, email, passwordHash, displayName: displayName || null }
  );
  return { id, email, displayName: displayName || null };
}

export async function deleteUser(id) {
  const db = await getPool();
  await db.execute("DELETE FROM users WHERE id = :id", { id });
}

export async function getUserData(userId) {
  const db = await getPool();
  const [rows] = await db.execute(
    "SELECT data_key AS dataKey, value, updated_at AS updatedAt FROM user_data WHERE user_id = :userId",
    { userId }
  );
  const out = {};
  for (const row of rows) {
    out[row.dataKey] = { value: parseJson(row.value, null), updatedAt: Number(row.updatedAt) };
  }
  return out;
}

/** Save items, keeping whichever copy of each key is newer. Returns the stored state. */
export async function putUserData(userId, items) {
  const db = await getPool();
  for (const [dataKey, { value, updatedAt }] of Object.entries(items)) {
    await db.execute(
      `INSERT INTO user_data (user_id, data_key, value, updated_at)
       VALUES (:userId, :dataKey, :value, :updatedAt)
       ON DUPLICATE KEY UPDATE
         value = IF(VALUES(updated_at) >= updated_at, VALUES(value), value),
         updated_at = GREATEST(updated_at, VALUES(updated_at))`,
      { userId, dataKey, value: JSON.stringify(value), updatedAt }
    );
  }
  return getUserData(userId);
}
