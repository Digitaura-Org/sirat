import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(__dirname, "..", "src", "lib", "hadithSections.json");

const collections = [
  { key: "bukhari", path: "bukhari" },
  { key: "muslim", path: "muslim" },
  { key: "abudawud", path: "abudawud" },
  { key: "tirmidhi", path: "tirmidhi" },
];

function strip(html) {
  return html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

async function scrape(pathSlug) {
  const html = await fetch(`https://sunnah.com/${pathSlug}`).then((r) => r.text());
  const map = {};

  // sunnah.com book cards
  const blockRe =
    /href="\/[^"]+\/(\d+)"[\s\S]*?book_title_english[^>]*>([\s\S]*?)<\/[\s\S]*?book_title_arabic[^>]*>([\s\S]*?)</gi;
  let m;
  while ((m = blockRe.exec(html))) {
    map[m[1]] = strip(m[3]);
  }

  if (!Object.keys(map).length) {
    const eng = [...html.matchAll(/book_title_english[^>]*>([^<]+)/g)].map((x) => x[1].trim());
    const ara = [...html.matchAll(/book_title_arabic[^>]*>([^<]+)/g)].map((x) => x[1].trim());
    const links = [...html.matchAll(/href="\/(?:bukhari|muslim|abudawud|tirmidhi)\/(\d+)"/g)].map(
      (x) => x[1]
    );
    const ids = [...new Set(links)].filter((id) => Number(id) > 0);
    ids.forEach((id, i) => {
      if (ara[i]) map[id] = ara[i];
    });
    console.log(pathSlug, "fallback eng/ara/ids", eng.length, ara.length, ids.length);
  }

  return map;
}

const existing = JSON.parse(fs.readFileSync(outPath, "utf8"));

for (const c of collections) {
  try {
    const map = await scrape(c.path);
    console.log(c.key, Object.keys(map).length, "sample:", map["1"]);
    if (Object.keys(map).length) {
      existing[c.key].sectionsAr = { ...(existing[c.key].sectionsAr || {}), ...map };
    }
  } catch (err) {
    console.error(c.key, err.message);
  }
}

fs.writeFileSync(outPath, JSON.stringify(existing));
console.log("done");
