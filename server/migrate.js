import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import { dbConfig } from "./config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CONTENT_TABLES = [
  "scholars",
  "blog_posts",
  "books",
  "videos",
  "adhkar",
  "daily_knowledge",
  "islamic_events",
  "tasbih_presets",
  "forum_posts",
];

async function ensureSortOrder(conn, database) {
  for (const table of CONTENT_TABLES) {
    const [cols] = await conn.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = 'sort_order'`,
      [database, table]
    );
    if (!cols.length) {
      await conn.query(
        `ALTER TABLE \`${database}\`.\`${table}\`
         ADD COLUMN sort_order INT NOT NULL DEFAULT 0 AFTER id`
      );
      console.log(`  + added sort_order to ${table}`);
    }
  }
}

async function ensureModuleImagesColumn(conn, database) {
  const [cols] = await conn.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'site_settings' AND COLUMN_NAME = 'module_images'`,
    [database]
  );
  if (!cols.length) {
    await conn.query(
      `ALTER TABLE \`${database}\`.site_settings
       ADD COLUMN module_images JSON NOT NULL DEFAULT (JSON_OBJECT()) AFTER footer`
    );
    console.log("  + added module_images to site_settings");
  }
}

async function migrate() {
  const { database, ...serverConfig } = dbConfig;
  const conn = await mysql.createConnection({
    ...serverConfig,
    multipleStatements: true,
  });

  try {
    const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf-8");
    await conn.query(schema);
    console.log(`MySQL schema applied for database "${database}".`);
    await ensureSortOrder(conn, database);
    await ensureModuleImagesColumn(conn, database);
  } finally {
    await conn.end();
  }
}

migrate().catch((err) => {
  console.error("Migration failed:", err.message);
  console.error(
    "Check MySQL is running and credentials in .env (MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE)."
  );
  process.exit(1);
});
