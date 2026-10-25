import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(__dirname, "..", "src", "lib", "hadithSections.json");
const data = JSON.parse(fs.readFileSync(outPath, "utf8"));

/** Exact English title → Arabic (for Abu Dawud & Tirmidhi gaps). */
const EXACT = {
  // Abu Dawud
  "Purification (Kitab Al-Taharah)": "كتاب الطهارة",
  "Prayer (Kitab Al-Salat)": "كتاب الصلاة",
  "The Book Of The Prayer For Rain (Kitab al-Istisqa')": "كتاب الاستسقاء",
  "Prayer (Kitab Al-Salat): Detailed Rules of Law about the Prayer during Journey":
    "كتاب تفريع أبواب صلاة السفر",
  "Prayer (Kitab Al-Salat): Voluntary Prayers": "كتاب التطوع",
  "Prayer (Kitab Al-Salat): Detailed Injunctions about Ramadan": "كتاب صلاة شهر رمضان",
  "Prayer (Kitab Al-Salat): Prostration while reciting the Qur'an": "كتاب سجود القرآن",
  "Prayer (Kitab Al-Salat): Detailed Injunctions about Witr": "كتاب الوتر",
  "Zakat (Kitab Al-Zakat)": "كتاب الزكاة",
  "The Book of Lost and Found Items": "كتاب اللقطة",
  "The Rites of Hajj (Kitab Al-Manasik Wa'l-Hajj)": "كتاب المناسك",
  "Marriage (Kitab Al-Nikah)": "كتاب النكاح",
  "Divorce (Kitab Al-Talaq)": "كتاب الطلاق",
  "Fasting (Kitab Al-Siyam)": "كتاب الصيام",
  "Jihad (Kitab Al-Jihad)": "كتاب الجهاد",
  "Sacrifice (Kitab Al-Dahaya)": "كتاب الضحايا",
  "Game (Kitab Al-Said)": "كتاب الصيد",
  "Wills (Kitab Al-Wasaya)": "كتاب الوصايا",
  "Shares of Inheritance (Kitab Al-Fara'id)": "كتاب الفرائض",
  "Tribute, Spoils, and Rulership (Kitab Al-Kharaj, Wal-Fai' Wal-Imarah)":
    "كتاب الخراج والإمارة والفيء",
  "Funerals (Kitab Al-Jana'iz)": "كتاب الجنائز",
  "Oaths and Vows (Kitab Al-Aiman Wa Al-Nudhur)": "كتاب الأيمان والنذور",
  "Commercial Transactions (Kitab Al-Buyu)": "كتاب البيوع",
  "Wages (Kitab Al-Ijarah)": "كتاب الإجارة",
  "The Office of the Judge (Kitab Al-Aqdiyah)": "كتاب الأقضية",
  "Knowledge (Kitab Al-Ilm)": "كتاب العلم",
  "Drinks (Kitab Al-Ashribah)": "كتاب الأشربة",
  "Foods (Kitab Al-At'imah)": "كتاب الأطعمة",
  "Medicine (Kitab Al-Tibb)": "كتاب الطب",
  "Divination and Omens (Kitab Al-Kahanah Wa Al-Tatayyur)": "كتاب الكهانة والتطير",
  "The Book of Manumission of Slaves": "كتاب العتق",
  "Dialects and Readings of the Qur'an (Kitab Al-Huruf Wa Al-Qira'at)":
    "كتاب الحروف والقراءات",
  "Hot Baths (Kitab Al-Hammam)": "كتاب الحمام",
  "Clothing (Kitab Al-Libas)": "كتاب اللباس",
  "Combing the Hair (Kitab Al-Tarajjul)": "كتاب الترجل",
  "Signet-Rings (Kitab Al-Khatam)": "كتاب الخاتم",
  "Trials and Fierce Battles (Kitab Al-Fitan Wa Al-Malahim)": "كتاب الفتن والملاحم",
  "The Promised Deliverer (Kitab Al-Mahdi)": "كتاب المهدي",
  "Battles (Kitab Al-Malahim)": "كتاب الملاحم",
  "Prescribed Punishments (Kitab Al-Hudud)": "كتاب الحدود",
  "Types of Blood-Wit (Kitab Al-Diyat)": "كتاب الديات",
  "Model Behavior of the Prophet (Kitab Al-Sunnah)": "كتاب السنة",
  "General Behavior (Kitab Al-Adab)": "كتاب الأدب",

  // Tirmidhi
  "The Book on Purification": "كتاب الطهارة",
  "The Book on Salat (Prayer)": "كتاب الصلاة",
  "The Book on Al-Witr": "كتاب الوتر",
  "The Book on the Day of Friday": "كتاب الجمعة",
  "The Book on the Two Eids": "كتاب العيدين",
  "The Book on Traveling": "كتاب السفر",
  "The Book on Zakat": "كتاب الزكاة",
  "The Book on Fasting": "كتاب الصوم",
  "The Book on Hajj": "كتاب الحج",
  "The Book on Jana''iz (Funerals)": "كتاب الجنائز",
  "The Book on Marriage": "كتاب النكاح",
  "The Book on Suckling": "كتاب الرضاع",
  "The Book on Divorce and Li'an": "كتاب الطلاق واللعان",
  "The Book on Business": "كتاب البيوع",
  "The Chapters On Judgements From The Messenger of Allah": "كتاب الأحكام",
  "The Book on Blood Money": "كتاب الديات",
  "The Book on Legal Punishments (Al-Hudud)": "كتاب الحدود",
  "The Book on Hunting": "كتاب الصيد",
  "The Book on Sacrifices": "كتاب الأضاحي",
  "The Book on Vows and Oaths": "كتاب النذور والأيمان",
  "The Book on Military Expeditions": "كتاب السير",
  "The Book on Virtues of Jihad": "كتاب فضائل الجهاد",
  "The Book on Jihad": "كتاب الجهاد",
  "The Book on Clothing": "كتاب اللباس",
  "The Book on Food": "كتاب الأطعمة",
  "The Book on Drinks": "كتاب الأشربة",
  "Chapters on Righteousness And Maintaining Good Relations With Relatives":
    "كتاب البر والصلة",
  "Chapters on Medicine": "كتاب الطب",
  "Chapters On Inheritance": "كتاب الفرائض",
  "Chapters On Wasaya (Wills and Testament)": "كتاب الوصايا",
  "Chapters On Wala' And Gifts": "كتاب الولاء والهبة",
  "Chapters On Al-Qadar": "كتاب القدر",
  "Chapters On Al-Fitan": "كتاب الفتن",
  "Chapters On Dreams": "كتاب الرؤيا",
  "Chapters On Witnesses": "كتاب الشهادات",
  "Chapters On Zuhd": "كتاب الزهد",
  "Chapters on the description of the Day of Judgement, Ar-Riqaq, and Al-Wara'":
    "كتاب صفة القيامة والرقائق والورع",
  "Chapters on the description of Paradise": "كتاب صفة الجنة",
  "The Book on the Description of Hellfire": "كتاب صفة جهنم",
  "The Book on Faith": "كتاب الإيمان",
  "Chapters on Knowledge": "كتاب العلم",
  "Chapters on Seeking Permission": "كتاب الاستئذان",
  "Chapters on Manners": "كتاب الأدب",
  "Chapters on Parables": "كتاب الأمثال",
  "Chapters on The Virtues of the Qur'an": "كتاب فضائل القرآن",
  "Chapters on Recitation": "كتاب القراءات",
  "Chapters on Tafsir": "كتاب تفسير القرآن",
  "Chapters on Supplication": "كتاب الدعوات",
  "Chapters on Virtues": "كتاب المناقب",
};

function extractKitab(title) {
  const m = title.match(/Kitab\s+([^)]+)\)/i);
  if (!m) return null;
  return `كتاب ${m[1].replace(/^Al-/i, "").trim()}`;
}

function translateTitle(en) {
  const t = (en || "").trim();
  if (!t) return "";
  if (EXACT[t]) return EXACT[t];
  const fromKitab = extractKitab(t);
  if (fromKitab) return fromKitab;
  if (/^The Book (on|of)\s+/i.test(t)) {
    return `كتاب ${t.replace(/^The Book (on|of)\s+/i, "").trim()}`;
  }
  if (/^Chapters on\s+/i.test(t)) {
    return `أبواب ${t.replace(/^Chapters on\s+/i, "").trim()}`;
  }
  return `كتاب ${t}`;
}

for (const key of ["abudawud", "tirmidhi"]) {
  const sections = data[key]?.sections || {};
  const map = { ...(data[key].sectionsAr || {}) };
  for (const [id, title] of Object.entries(sections)) {
    if (id === "0" || !title) continue;
    if (!map[id]) map[id] = translateTitle(title);
  }
  data[key].sectionsAr = map;
  console.log(key, Object.keys(map).length, "sample", map["1"]);
}

fs.writeFileSync(outPath, JSON.stringify(data));
console.log("updated");
