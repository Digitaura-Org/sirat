import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(__dirname, "..", "src", "lib", "hadithSections.json");

const collections = [
  { key: "bukhari", url: "https://taqwapath.com/hadees/bukhari/chapters/" },
  { key: "muslim", url: "https://taqwapath.com/hadees/muslim/chapters/" },
  { key: "abudawud", url: "https://taqwapath.com/hadees/abudawood/chapters/" },
  { key: "tirmidhi", url: "https://taqwapath.com/hadees/tirmidhi/chapters/" },
];

function stripTags(html) {
  return html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

async function scrapeArabicTitles(url) {
  const html = await fetch(url).then((r) => r.text());
  const map = {};
  const rowRe = /<tr[\s\S]*?<\/tr>/gi;
  let row;
  while ((row = rowRe.exec(html))) {
    const cellRe = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;
    const cells = [];
    let cell;
    while ((cell = cellRe.exec(row[0]))) {
      cells.push(stripTags(cell[1]));
    }
    if (cells.length >= 3 && /^\d+$/.test(cells[0])) {
      map[cells[0]] = cells[2];
    }
  }
  return map;
}

const existing = JSON.parse(fs.readFileSync(outPath, "utf8"));

for (const c of collections) {
  try {
    const map = await scrapeArabicTitles(c.url);
    console.log(c.key, Object.keys(map).length, "sample:", map["1"]);
    if (!existing[c.key]) existing[c.key] = { sections: {}, section_detail: {} };
    existing[c.key].sectionsAr = map;
  } catch (err) {
    console.error(c.key, "FAIL", err.message);
  }
}

fs.writeFileSync(outPath, JSON.stringify(existing));
console.log("updated", outPath);
