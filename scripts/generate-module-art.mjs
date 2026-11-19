/**
 * Generates the home-page module tiles (public/modules/*.svg) in the Sirat
 * Andalusian palette: turquoise, terracotta, sand and deep ink.
 *
 *   node scripts/generate-module-art.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "modules");
const GOLD = "#FFCF7A";

const VARIANTS = {
  turq: { bg1: "#1A93B8", bg2: "#0B4F66", P: "#FBF1DE", A: "#F0956A", D: "#0B3A4A", arch: "#FFFFFF", archO: 0.1, pat: "#FFFFFF", patO: 0.07 },
  ink: { bg1: "#1C3746", bg2: "#0A1418", P: "#F6E7CF", A: "#3FB6D6", D: "#0A1418", arch: "#3FB6D6", archO: 0.1, pat: "#3FB6D6", patO: 0.08 },
  clay: { bg1: "#DA7A4E", bg2: "#8E3F22", P: "#FBF1DE", A: "#0E5F79", D: "#5A2512", arch: "#FFFFFF", archO: 0.12, pat: "#FFFFFF", patO: 0.08 },
  sand: { bg1: "#F9EDD8", bg2: "#E8CEA3", P: "#127A9C", A: "#C8643B", D: "#0B3A4A", arch: "#127A9C", archO: 0.08, pat: "#127A9C", patO: 0.09 },
};

const star4 = (x, y, r, fill) =>
  `<path d="M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${fill}"/>`;

/** Crescent opening to the right: outer circle radius r, inner arc flatter. */
const crescent = (cx, cy, r, fill) =>
  `<path d="M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx} ${cy + r} A${(r * 1.3).toFixed(1)} ${(r * 1.3).toFixed(1)} 0 0 1 ${cx} ${cy - r} Z" fill="${fill}"/>`;

/** Each motif is drawn around (0,0) within roughly ±75 units. */
const MOTIFS = {
  quran: ({ P, A, D }) => `
    <path d="M-40 46 L34 82 M40 46 L-34 82" stroke="${A}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-66 -22 Q-34 -38 0 -24 L0 42 Q-34 28 -66 44 Z" fill="${P}"/>
    <path d="M66 -22 Q34 -38 0 -24 L0 42 Q34 28 66 44 Z" fill="${P}"/>
    <path d="M0 -24 V42" stroke="${D}" stroke-opacity=".35" stroke-width="2"/>
    <g stroke="${A}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".85">
      <path d="M-56 -10 Q-32 -22 -10 -12"/><path d="M-56 4 Q-32 -8 -10 2"/><path d="M-56 18 Q-32 6 -10 16"/>
      <path d="M56 -10 Q32 -22 10 -12"/><path d="M56 4 Q32 -8 10 2"/><path d="M56 18 Q32 6 10 16"/>
    </g>`,
  salah: ({ P, A, D }) => `
    <rect x="-46" y="-64" width="92" height="128" rx="8" fill="${A}"/>
    <rect x="-38" y="-56" width="76" height="112" rx="5" fill="none" stroke="${P}" stroke-width="2.5"/>
    <path d="M-24 44 V-12 Q-24 -42 0 -48 Q24 -42 24 -12 V44 Z" fill="${D}" fill-opacity=".28" stroke="${P}" stroke-width="2.5"/>
    <circle cx="0" cy="-26" r="5" fill="${P}"/>
    <g stroke="${P}" stroke-width="2.5" stroke-linecap="round">${[-36, -24, -12, 0, 12, 24, 36].map((x) => `<path d="M${x} 66 v9"/>`).join("")}</g>`,
  learn: ({ P, A }) => `
    <path d="M-42 4 V34 Q0 56 42 34 V4 L0 22 Z" fill="${A}"/>
    <path d="M-74 -10 L0 -42 L74 -10 L0 22 Z" fill="${P}"/>
    <path d="M0 -10 L56 2 V42" stroke="${A}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M50 42 h12 l-3 18 h-6 z" fill="${A}"/>
    <circle cx="0" cy="-10" r="5" fill="${A}"/>`,
  tasbih: ({ P, A }) => {
    const beads = Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2 - Math.PI / 2;
      return `<circle cx="${(Math.cos(a) * 50).toFixed(1)}" cy="${(Math.sin(a) * 50 - 12).toFixed(1)}" r="${i % 11 === 0 ? 7.5 : 6}" fill="${i % 11 === 0 ? A : P}"/>`;
    }).join("");
    return `<circle cx="0" cy="-12" r="50" fill="none" stroke="${P}" stroke-opacity=".35" stroke-width="2"/>${beads}
      <path d="M0 38 V56" stroke="${A}" stroke-width="3"/><circle cx="0" cy="58" r="7" fill="${A}"/>
      <path d="M-8 62 L-12 82 M0 64 V84 M8 62 L12 82" stroke="${A}" stroke-width="3" stroke-linecap="round"/>`;
  },
  adhkar: ({ P, A }) => `
    ${crescent(12, 0, 58, P)}
    ${star4(36, -30, 14, A)}${star4(58, 10, 9, A)}${star4(30, 30, 7, P)}`,
  kids: ({ P, A, D }) => `
    <path d="M-10 -66 L32 -14 L-10 40 L-52 -14 Z" fill="${A}"/>
    <path d="M-10 -66 V40 M-52 -14 H32" stroke="${P}" stroke-width="3"/>
    <path d="M-10 40 Q-20 58 -6 66 T-4 92" stroke="${P}" stroke-width="3" fill="none"/>
    <path d="M-17 56 l6 -4 l2 7 z M-8 74 l6 -4 l2 7 z" fill="${P}"/>
    ${star4(46, -50, 18, P)}${star4(60, 6, 9, P)}${star4(-62, 30, 8, P)}`,
  timeline: ({ P, A }) => `
    <rect x="-46" y="-70" width="92" height="12" rx="4" fill="${A}"/><rect x="-46" y="58" width="92" height="12" rx="4" fill="${A}"/>
    <path d="M-36 -58 H36 Q36 -16 7 0 Q36 16 36 58 H-36 Q-36 16 -7 0 Q-36 -16 -36 -58 Z" fill="${P}" fill-opacity=".92"/>
    <path d="M-22 -40 H22 Q14 -20 0 -10 Q-14 -20 -22 -40 Z" fill="${A}"/>
    <path d="M-26 58 Q0 26 26 58 Z" fill="${A}"/><path d="M0 -6 V40" stroke="${A}" stroke-width="2" stroke-dasharray="3 4"/>`,
  scholars: ({ P, A, D }) => `
    <rect x="-66" y="34" width="96" height="16" rx="3" fill="${A}"/><rect x="-58" y="18" width="88" height="16" rx="3" fill="${P}"/>
    <rect x="-62" y="2" width="84" height="16" rx="3" fill="${A}" fill-opacity=".75"/>
    <path d="M30 50 h30 v-20 a15 8 0 0 0 -30 0 z" fill="${D}" fill-opacity=".55"/>
    <path d="M44 28 C40 -10 52 -44 74 -64 C70 -32 62 -6 48 26 Z" fill="${P}"/>
    <path d="M46 26 L66 -50" stroke="${A}" stroke-width="2"/>`,
  hijri: ({ P, A, D }) => `
    <rect x="-56" y="-46" width="112" height="104" rx="12" fill="${P}"/>
    <path d="M-56 -34 a12 12 0 0 1 12 -12 h88 a12 12 0 0 1 12 12 v12 h-112 z" fill="${A}"/>
    <rect x="-32" y="-58" width="8" height="22" rx="4" fill="${D}"/><rect x="24" y="-58" width="8" height="22" rx="4" fill="${D}"/>
    ${crescent(4, 18, 22, A)}
    ${[[-38, -4], [-38, 16], [-38, 36], [32, -4], [32, 16], [32, 36]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="8" rx="2" fill="${D}" fill-opacity=".35"/>`).join("")}`,
  books: ({ P, A, D }) => `
    <rect x="-70" y="56" width="140" height="8" rx="3" fill="${P}"/>
    <rect x="-58" y="-26" width="24" height="82" rx="3" fill="${A}"/><rect x="-30" y="-46" width="22" height="102" rx="3" fill="${P}"/>
    <rect x="-4" y="-18" width="26" height="74" rx="3" fill="${A}" fill-opacity=".8"/>
    <rect x="30" y="-40" width="22" height="96" rx="3" fill="${P}" transform="rotate(14 41 56)"/>
    <g stroke="${D}" stroke-opacity=".35" stroke-width="2"><path d="M-58 -12 h24 M-58 42 h24 M-30 -30 h22 M-30 40 h22 M-4 -4 h26"/></g>`,
  animations: ({ P, A, D }) => `
    <rect x="-64" y="-46" width="128" height="92" rx="14" fill="${P}"/>
    <path d="M-12 -22 L26 0 L-12 22 Z" fill="${A}"/>
    <g fill="${D}" fill-opacity=".3">${[-48, -26, -4, 18, 40].map((x) => `<rect x="${x}" y="-40" width="10" height="7" rx="2"/><rect x="${x}" y="33" width="10" height="7" rx="2"/>`).join("")}</g>
    ${star4(58, -58, 12, A)}`,
  blog: ({ P, A, D }) => `
    <path d="M-50 -62 H26 L46 -42 V62 H-50 Z" fill="${P}"/><path d="M26 -62 V-42 H46" fill="${D}" fill-opacity=".2"/>
    <g stroke="${D}" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"><path d="M-36 -36 h44 M-36 -20 h60 M-36 -4 h56 M-36 12 h40 M-36 28 h50"/></g>
    <path d="M30 52 C30 10 46 -24 72 -44 C66 -6 54 22 36 52 Z" fill="${A}"/><path d="M33 50 L66 -34" stroke="${P}" stroke-width="2"/>`,
  ramadan: ({ P, A, D }) => `
    <path d="M0 -76 v10" stroke="${P}" stroke-width="3"/><circle cx="0" cy="-62" r="6" fill="none" stroke="${P}" stroke-width="3"/>
    <path d="M-26 -36 L0 -56 L26 -36 Z" fill="${A}"/>
    <path d="M-30 -36 H30 L38 0 L24 40 H-24 L-38 0 Z" fill="${P}"/>
    <path d="M-16 -26 H16 L22 0 L14 30 H-14 L-22 0 Z" fill="${GOLD}"/>
    <path d="M0 -26 V30 M-22 0 H22" stroke="${D}" stroke-opacity=".3" stroke-width="2"/>
    <path d="M-24 40 H24 L18 54 H-18 Z" fill="${A}"/>
    ${crescent(60, -30, 18, P)}`,
  zakat: ({ P, A, D }) => {
    const stack = (x, n) =>
      Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${50 - i * 12}" rx="24" ry="8" fill="${i % 2 ? P : A}"/><ellipse cx="${x}" cy="${46 - i * 12}" rx="24" ry="8" fill="${i % 2 ? A : P}"/>`).join("");
    return `${stack(-44, 4)}${stack(0, 6)}${stack(44, 3)}
      <circle cx="0" cy="-48" r="16" fill="${A}"/><circle cx="0" cy="-48" r="10" fill="none" stroke="${P}" stroke-width="2.5"/>
      <path d="M0 -54 v12" stroke="${D}" stroke-opacity=".4" stroke-width="2"/>`;
  },
  tajweed: ({ P, A }) => `
    <text x="-6" y="34" text-anchor="middle" font-family="Amiri, 'Traditional Arabic', 'Arial', serif" font-size="110" font-weight="700" fill="${P}">ق</text>
    <g stroke="${A}" stroke-width="5" fill="none" stroke-linecap="round">
      <path d="M48 -26 Q62 -6 48 14"/><path d="M60 -40 Q84 -6 60 28"/><path d="M-60 -26 Q-74 -6 -60 14"/>
    </g>`,
  mosques: ({ P, A }) => `
    <path d="M-36 60 V20 H36 V60 Z" fill="${P}"/>
    <path d="M-30 22 C-30 -6 -14 -18 0 -26 C14 -18 30 -6 30 22 Z" fill="${P}"/>
    <rect x="44" y="-30" width="14" height="90" fill="${P}"/><path d="M42 -30 L51 -54 L60 -30 Z" fill="${P}"/>
    <path d="M-8 60 V42 a8 8 0 0 1 16 0 V60 Z" fill="${A}"/>
    <path d="M-50 -30 a18 18 0 0 1 36 0 c0 16 -18 30 -18 30 s-18 -14 -18 -30 z" fill="${A}"/><circle cx="-32" cy="-31" r="6.5" fill="${P}"/>`,
  forum: ({ P, A, D }) => `
    <path d="M-64 -44 h76 a12 12 0 0 1 12 12 v38 a12 12 0 0 1 -12 12 h-46 l-18 16 v-16 h-12 a12 12 0 0 1 -12 -12 v-38 a12 12 0 0 1 12 -12 z" fill="${P}"/>
    <path d="M-10 0 h66 a12 12 0 0 1 12 12 v34 a12 12 0 0 1 -12 12 h-8 v16 l-18 -16 h-40 a12 12 0 0 1 -12 -12 v-34 a12 12 0 0 1 12 -12 z" fill="${A}"/>
    <g fill="${D}" fill-opacity=".45"><circle cx="-42" cy="-14" r="5"/><circle cx="-26" cy="-14" r="5"/><circle cx="-10" cy="-14" r="5"/></g>
    <g fill="${P}"><circle cx="12" cy="30" r="5"/><circle cx="28" cy="30" r="5"/><circle cx="44" cy="30" r="5"/></g>`,
  challenges: ({ P, A }) => `
    <path d="M-34 -56 H34 V-14 A34 34 0 0 1 -34 -14 Z" fill="${A}"/>
    <path d="M-34 -46 H-52 Q-54 -14 -28 -6 M34 -46 H52 Q54 -14 28 -6" stroke="${A}" stroke-width="7" fill="none"/>
    <rect x="-6" y="18" width="12" height="22" fill="${A}"/><rect x="-30" y="40" width="60" height="14" rx="3" fill="${P}"/>
    <rect x="-38" y="54" width="76" height="12" rx="3" fill="${A}"/>${star4(0, -30, 16, P)}`,
  historyMap: ({ P, A, D }) => `
    <path d="M-66 -44 L-22 -58 L22 -44 L66 -58 V50 L22 64 L-22 50 L-66 64 Z" fill="${P}"/>
    <path d="M-22 -58 V50 M22 -44 V64" stroke="${D}" stroke-opacity=".2" stroke-width="2"/>
    <path d="M-22 -44 L22 -30 V64 L-22 50 Z" fill="${D}" fill-opacity=".08"/>
    <path d="M-50 40 Q-30 0 -6 16 T38 -20" stroke="${A}" stroke-width="3.5" fill="none" stroke-dasharray="6 6" stroke-linecap="round"/>
    <path d="M30 -44 a14 14 0 0 1 28 0 c0 12 -14 24 -14 24 s-14 -12 -14 -24 z" fill="${A}"/><circle cx="44" cy="-44" r="5" fill="${P}"/>`,
  radio: ({ P, A, D }) => `
    <path d="M-30 -30 L30 -62" stroke="${P}" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="-62" r="5" fill="${A}"/>
    <rect x="-66" y="-30" width="132" height="86" rx="16" fill="${P}"/>
    <g fill="${D}" fill-opacity=".35">${Array.from({ length: 20 }, (_, i) => `<circle cx="${-48 + (i % 5) * 12}" cy="${-12 + Math.floor(i / 5) * 12}" r="3.5"/>`).join("")}</g>
    <circle cx="36" cy="10" r="18" fill="${A}"/><circle cx="36" cy="10" r="7" fill="${P}"/>
    <g stroke="${A}" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-72 -50 Q-84 -36 -72 -22"/><path d="M-84 -60 Q-102 -36 -84 -12"/></g>`,
  khatmah: ({ P, A, D }) => `
    <path d="M-66 -12 Q-34 -28 0 -14 L0 50 Q-34 36 -66 52 Z" fill="${P}"/>
    <path d="M66 -12 Q34 -28 0 -14 L0 50 Q34 36 66 52 Z" fill="${P}"/>
    <path d="M0 -14 V50" stroke="${D}" stroke-opacity=".35" stroke-width="2"/>
    <circle cx="30" cy="-46" r="24" fill="${A}"/><path d="M19 -46 l8 8 l15 -16" stroke="${P}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  names: ({ P, A }) => `
    <rect x="-52" y="-52" width="104" height="104" rx="6" fill="${P}" fill-opacity=".95"/>
    <rect x="-52" y="-52" width="104" height="104" rx="6" fill="${P}" transform="rotate(45)"/>
    <circle r="44" fill="none" stroke="${A}" stroke-width="2.5"/>
    <text x="0" y="16" text-anchor="middle" font-family="Amiri, 'Traditional Arabic', 'Arial', serif" font-size="44" font-weight="700" fill="${A}">الله</text>`,
};

const TILES = {
  quran: "turq", salah: "clay", learn: "ink", tasbih: "sand", adhkar: "ink", kids: "clay",
  timeline: "sand", scholars: "turq", hijri: "ink", books: "clay", animations: "turq", blog: "sand",
  ramadan: "ink", zakat: "turq", tajweed: "clay", mosques: "sand", forum: "turq", challenges: "ink",
  "history-map": "clay", radio: "ink", khatmah: "sand", names: "turq",
};

function tile(name, variant) {
  const v = VARIANTS[variant];
  const motif = MOTIFS[name === "history-map" ? "historyMap" : name](v);
  const id = name.replace(/[^a-z]/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
  <defs>
    <linearGradient id="bg-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${v.bg1}"/><stop offset="1" stop-color="${v.bg2}"/>
    </linearGradient>
    <radialGradient id="glow-${id}" cx="0.5" cy="0.55" r="0.5">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="${variant === "sand" ? 0.45 : 0.16}"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <pattern id="pat-${id}" width="50" height="50" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${v.pat}" stroke-opacity="${v.patO}" stroke-width="1.2">
        <rect x="13" y="13" width="24" height="24"/><rect x="13" y="13" width="24" height="24" transform="rotate(45 25 25)"/>
        <path d="M0 25 H8 M42 25 H50 M25 0 V8 M25 42 V50"/>
      </g>
    </pattern>
  </defs>
  <rect width="400" height="300" fill="url(#bg-${id})"/>
  <rect width="400" height="300" fill="url(#pat-${id})"/>
  <path d="M110 300 V140 C110 70 150 34 200 26 C250 34 290 70 290 140 V300 Z" fill="${v.arch}" fill-opacity="${v.archO}" stroke="${GOLD}" stroke-opacity="${variant === "sand" ? 0.0 : 0.35}" stroke-width="2"/>
  <ellipse cx="200" cy="165" rx="150" ry="110" fill="url(#glow-${id})"/>
  <g transform="translate(200 160) scale(1.05)">${motif}</g>
  ${star4(62, 58, 7, variant === "sand" ? "#C8643B" : GOLD).replace("/>", ` opacity="0.7"/>`)}
  ${star4(342, 82, 5, variant === "sand" ? "#127A9C" : "#FFFFFF").replace("/>", ` opacity="0.55"/>`)}
</svg>
`;
}

mkdirSync(OUT, { recursive: true });
for (const [name, variant] of Object.entries(TILES)) {
  writeFileSync(join(OUT, `${name}.svg`), tile(name, variant));
}
console.log(`Wrote ${Object.keys(TILES).length} tiles to ${OUT}`);
