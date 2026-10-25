import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Volume2, ChevronDown, ChevronRight, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";

interface TajweedExample {
  arabic: string;
  surah: string;
  explanation: string;
}

interface TajweedRule {
  id: string;
  nameEn: string;
  nameAr: string;
  category: string;
  categoryAr: string;
  color: string;
  description: string;
  descriptionAr: string;
  letterInfo: string;
  letterInfoAr: string;
  examples: TajweedExample[];
}

const TAJWEED_RULES: TajweedRule[] = [
  {
    id: "izhaar",
    nameEn: "Izhaar (إظهار)",
    nameAr: "الإظهار",
    category: "Noon Sakinah & Tanween",
    categoryAr: "النون الساكنة والتنوين",
    color: "hsl(var(--primary))",
    description: "Clear pronunciation of Noon Sakinah or Tanween when followed by one of the 6 throat letters (ء ه ع ح غ خ). The noon is pronounced clearly without merging or hiding.",
    descriptionAr: "إظهار النون الساكنة أو التنوين عند حروف الحلق الستة بدون إدغام أو إخفاء.",
    letterInfo: "Throat letters: ء ه ع ح غ خ",
    letterInfoAr: "حروف الحلق: ء ه ع ح غ خ",
    examples: [
      { arabic: "مَنْ آمَنَ", surah: "Al-Baqarah 2:62", explanation: "Noon sakinah before Hamza (ء) — pronounced clearly" },
      { arabic: "مِنْ عِلْمٍ", surah: "An-Najm 53:28", explanation: "Noon sakinah before Ain (ع) — clear pronunciation" },
      { arabic: "يَنْهَوْنَ", surah: "Al-An'am 6:26", explanation: "Noon sakinah before Ha (ه) — Izhaar applied" },
    ],
  },
  {
    id: "idgham-ghunnah",
    nameEn: "Idgham with Ghunnah (إدغام بغنة)",
    nameAr: "الإدغام بغنة",
    category: "Noon Sakinah & Tanween",
    categoryAr: "النون الساكنة والتنوين",
    color: "hsl(142, 71%, 45%)",
    description: "Merging Noon Sakinah or Tanween into the following letter with nasalization (ghunnah) when followed by ي ن م و. The noon sound merges into the next letter with a nasal hum lasting 2 counts.",
    descriptionAr: "إدغام النون الساكنة أو التنوين مع غنة في الحروف: ي ن م و.",
    letterInfo: "Letters: ي ن م و (remembered as يَنْمُو)",
    letterInfoAr: "حروف: ي ن م و (تُجمع في كلمة يَنْمُو)",
    examples: [
      { arabic: "مَن يَقُولُ", surah: "Al-Baqarah 2:8", explanation: "Noon sakinah merges into Ya (ي) with nasal sound" },
      { arabic: "مِن وَلِيٍّ", surah: "Al-Baqarah 2:107", explanation: "Noon sakinah merges into Waw (و) with ghunnah" },
      { arabic: "صِرَاطًا مُسْتَقِيمًا", surah: "An-Nisa 4:68", explanation: "Tanween merges into Meem (م) with nasalization" },
    ],
  },
  {
    id: "idgham-no-ghunnah",
    nameEn: "Idgham without Ghunnah (إدغام بلا غنة)",
    nameAr: "الإدغام بلا غنة",
    category: "Noon Sakinah & Tanween",
    categoryAr: "النون الساكنة والتنوين",
    color: "hsl(200, 80%, 50%)",
    description: "Merging Noon Sakinah or Tanween into the following letter without nasalization when followed by ل or ر. The noon completely disappears into the next letter.",
    descriptionAr: "إدغام النون الساكنة أو التنوين بدون غنة في حرفي اللام والراء.",
    letterInfo: "Letters: ل ر",
    letterInfoAr: "حروف: ل ر",
    examples: [
      { arabic: "مِن رَبِّهِمْ", surah: "Al-Baqarah 2:5", explanation: "Noon sakinah merges completely into Ra (ر)" },
      { arabic: "مِن لَدُنْهُ", surah: "An-Nisa 4:40", explanation: "Noon sakinah merges into Lam (ل) without nasalization" },
    ],
  },
  {
    id: "ikhfa",
    nameEn: "Ikhfa (إخفاء)",
    nameAr: "الإخفاء",
    category: "Noon Sakinah & Tanween",
    categoryAr: "النون الساكنة والتنوين",
    color: "hsl(280, 60%, 55%)",
    description: "Hiding the Noon Sakinah or Tanween sound (between Izhaar and Idgham) when followed by one of 15 letters. A nasal sound replaces the noon for 2 counts.",
    descriptionAr: "إخفاء صوت النون الساكنة أو التنوين عند أحد حروف الإخفاء الخمسة عشر.",
    letterInfo: "15 letters: ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك",
    letterInfoAr: "١٥ حرفاً: ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك",
    examples: [
      { arabic: "أَنتُمْ", surah: "Al-Baqarah 2:85", explanation: "Noon sakinah hidden before Ta (ت)" },
      { arabic: "مُنذِرٌ", surah: "Ar-Ra'd 13:7", explanation: "Noon sakinah hidden before Dhal (ذ)" },
      { arabic: "مِن قَبْلِ", surah: "Al-Baqarah 2:25", explanation: "Noon sakinah hidden before Qaf (ق)" },
    ],
  },
  {
    id: "iqlab",
    nameEn: "Iqlab (إقلاب)",
    nameAr: "الإقلاب",
    category: "Noon Sakinah & Tanween",
    categoryAr: "النون الساكنة والتنوين",
    color: "hsl(30, 80%, 50%)",
    description: "Converting the Noon Sakinah or Tanween into a Meem sound (م) when followed by the letter Ba (ب), with a nasal hum of 2 counts.",
    descriptionAr: "قلب النون الساكنة أو التنوين ميماً مخفاة عند حرف الباء.",
    letterInfo: "Only before: ب",
    letterInfoAr: "فقط قبل حرف: ب",
    examples: [
      { arabic: "أَنبِئْهُم", surah: "Al-Baqarah 2:33", explanation: "Noon sakinah converts to Meem before Ba (ب)" },
      { arabic: "مِن بَعْدِ", surah: "Al-Baqarah 2:27", explanation: "Noon sakinah becomes Meem before Ba (ب)" },
      { arabic: "سَمِيعٌ بَصِيرٌ", surah: "Al-Isra 17:1", explanation: "Tanween converts to Meem before Ba (ب)" },
    ],
  },
  {
    id: "idgham-meem",
    nameEn: "Idgham Shafawi (إدغام شفوي)",
    nameAr: "الإدغام الشفوي",
    category: "Meem Sakinah",
    categoryAr: "الميم الساكنة",
    color: "hsl(340, 65%, 50%)",
    description: "When Meem Sakinah is followed by another Meem, the two merge with ghunnah (nasalization) lasting 2 counts.",
    descriptionAr: "إدغام الميم الساكنة في ميم مثلها مع الغنة.",
    letterInfo: "Meem Sakinah + م",
    letterInfoAr: "ميم ساكنة + م",
    examples: [
      { arabic: "لَهُم مَا", surah: "Al-Baqarah 2:25", explanation: "Meem sakinah merges into following Meem with ghunnah" },
      { arabic: "كُنتُم مُؤْمِنِينَ", surah: "Al-Baqarah 2:91", explanation: "Two meems merge with nasalization" },
    ],
  },
  {
    id: "ikhfa-shafawi",
    nameEn: "Ikhfa Shafawi (إخفاء شفوي)",
    nameAr: "الإخفاء الشفوي",
    category: "Meem Sakinah",
    categoryAr: "الميم الساكنة",
    color: "hsl(170, 60%, 42%)",
    description: "Hiding the Meem Sakinah when followed by the letter Ba (ب), with a slight nasalization on the lips.",
    descriptionAr: "إخفاء الميم الساكنة عند حرف الباء مع الغنة.",
    letterInfo: "Meem Sakinah + ب",
    letterInfoAr: "ميم ساكنة + ب",
    examples: [
      { arabic: "تَرْمِيهِم بِحِجَارَةٍ", surah: "Al-Fil 105:4", explanation: "Meem sakinah hidden before Ba (ب)" },
      { arabic: "يَعْتَصِم بِاللَّهِ", surah: "Al-Imran 3:101", explanation: "Meem sakinah hidden before Ba (ب) with ghunnah" },
    ],
  },
  {
    id: "qalqalah",
    nameEn: "Qalqalah (قلقلة)",
    nameAr: "القلقلة",
    category: "Pronunciation",
    categoryAr: "النطق",
    color: "hsl(0, 70%, 55%)",
    description: "A bouncing/echoing sound produced when one of the Qalqalah letters (ق ط ب ج د) has a sukoon. Minor Qalqalah in the middle of a word, Major Qalqalah at the end of a word or verse.",
    descriptionAr: "اضطراب الصوت عند النطق بأحد حروف القلقلة الساكنة: ق ط ب ج د.",
    letterInfo: "Letters: ق ط ب ج د (remembered as قُطْبُ جَدٍّ)",
    letterInfoAr: "حروف: ق ط ب ج د (تُجمع في: قُطْبُ جَدٍّ)",
    examples: [
      { arabic: "يَقْطَعُونَ", surah: "Al-Baqarah 2:27", explanation: "Qaf (ق) with sukoon — Minor Qalqalah (mid-word)" },
      { arabic: "الْفَلَقْ", surah: "Al-Falaq 113:1", explanation: "Qaf (ق) at end of verse — Major Qalqalah" },
      { arabic: "مَسَدْ", surah: "Al-Masad 111:5", explanation: "Dal (د) at end of verse — Major Qalqalah" },
    ],
  },
  {
    id: "madd",
    nameEn: "Madd (المد)",
    nameAr: "المد",
    category: "Elongation",
    categoryAr: "المدود",
    color: "hsl(220, 70%, 55%)",
    description: "Elongation of a vowel sound. Natural Madd (2 counts) occurs with Alif, Waw, or Ya. Secondary Madd (4-6 counts) occurs when followed by a hamza or sukoon.",
    descriptionAr: "إطالة صوت الحرف. المد الطبيعي حركتان، والمد الفرعي من ٤ إلى ٦ حركات.",
    letterInfo: "Madd letters: ا و ي — Types: Natural (2), Connected (4-5), Separate (4-5), Necessary (6)",
    letterInfoAr: "حروف المد: ا و ي — أنواع: طبيعي (٢)، متصل (٤-٥)، منفصل (٤-٥)، لازم (٦)",
    examples: [
      { arabic: "قَالَ", surah: "Al-Baqarah 2:30", explanation: "Natural Madd — Alif after Fatha (2 counts)" },
      { arabic: "جَاءَ", surah: "An-Nasr 110:1", explanation: "Connected Madd — Alif followed by Hamza in same word (4-5 counts)" },
      { arabic: "بِمَا أُنزِلَ", surah: "Al-Baqarah 2:4", explanation: "Separate Madd — Madd letter at end of word, Hamza at start of next (4-5 counts)" },
    ],
  },
  {
    id: "ghunnah",
    nameEn: "Ghunnah (غنة)",
    nameAr: "الغنة",
    category: "Nasalization",
    categoryAr: "الغنة",
    color: "hsl(50, 80%, 45%)",
    description: "A nasal sound that comes from the nose when pronouncing Noon or Meem with Shaddah. The ghunnah lasts for 2 counts and adds a melodic resonance.",
    descriptionAr: "صوت أغن يخرج من الأنف عند النطق بالنون أو الميم المشددة لمدة حركتين.",
    letterInfo: "Applied to: نّ مّ (Noon and Meem with Shaddah)",
    letterInfoAr: "تطبق على: نّ مّ (النون والميم المشددتين)",
    examples: [
      { arabic: "إِنَّ", surah: "Al-Baqarah 2:6", explanation: "Noon with Shaddah — Ghunnah of 2 counts" },
      { arabic: "ثُمَّ", surah: "Al-Baqarah 2:28", explanation: "Meem with Shaddah — Ghunnah of 2 counts" },
      { arabic: "أَمَّنْ", surah: "An-Naml 27:62", explanation: "Meem with Shaddah — clear nasalization" },
    ],
  },
];

const CATEGORIES = [...new Set(TAJWEED_RULES.map((r) => r.category))];

const speakArabic = (text: string) => {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ar-SA";
    utterance.rate = 0.7;
    utterance.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find((v) => v.lang.startsWith("ar"));
    if (arabicVoice) utterance.voice = arabicVoice;
    window.speechSynthesis.speak(utterance);
  }
};

const TajweedPage = () => {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [expandedRule, setExpandedRule] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const filteredRules =
    activeCategory === "all"
      ? TAJWEED_RULES
      : TAJWEED_RULES.filter((r) => r.category === activeCategory);

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero py-16 text-center text-primary-foreground">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="container mx-auto px-4">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-80" />
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">{t("tajweed.title")}</h1>
          <p className="text-primary-foreground/80 max-w-lg mx-auto">{t("tajweed.subtitle")}</p>
        </motion.div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            <button
              onClick={() => setActiveCategory("all")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === "all"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {t("tajweed.allRules")}
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {isAr ? TAJWEED_RULES.find((r) => r.category === cat)?.categoryAr : cat}
              </button>
            ))}
          </div>

          {/* Rules */}
          <div className="space-y-4">
            {filteredRules.map((rule, idx) => {
              const isExpanded = expandedRule === rule.id;
              return (
                <motion.div
                  key={rule.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="islamic-card overflow-hidden"
                >
                  {/* Header */}
                  <button
                    onClick={() => setExpandedRule(isExpanded ? null : rule.id)}
                    className="w-full flex items-center gap-4 p-5 text-start hover:bg-muted/30 transition-colors"
                  >
                    <div
                      className="w-3 h-12 rounded-full flex-shrink-0"
                      style={{ backgroundColor: rule.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-bold text-foreground text-lg">
                          {isAr ? rule.nameAr : rule.nameEn}
                        </h3>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {isAr ? rule.categoryAr : rule.category}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {isAr ? rule.descriptionAr : rule.description}
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-muted-foreground">
                      {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                    </div>
                  </button>

                  {/* Expanded Content */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 space-y-4">
                          {/* Letter Info */}
                          <div
                            className="p-3 rounded-lg text-sm font-medium"
                            style={{ backgroundColor: `${rule.color}15`, color: rule.color }}
                          >
                            <Star className="w-4 h-4 inline-block me-2" />
                            {isAr ? rule.letterInfoAr : rule.letterInfo}
                          </div>

                          {/* Full Description */}
                          <p className="text-sm text-foreground/80 leading-relaxed">
                            {isAr ? rule.descriptionAr : rule.description}
                          </p>

                          {/* Examples */}
                          <div>
                            <h4 className="text-sm font-bold text-foreground mb-3">{t("tajweed.examples")}</h4>
                            <div className="space-y-3">
                              {rule.examples.map((ex, exIdx) => (
                                <div
                                  key={exIdx}
                                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50"
                                >
                                  <button
                                    onClick={() => speakArabic(ex.arabic)}
                                    className="flex-shrink-0 w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center hover:bg-accent/20 transition-colors"
                                    title={t("tajweed.listen")}
                                  >
                                    <Volume2 className="w-4 h-4" />
                                  </button>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-arabic text-xl text-foreground mb-1" dir="rtl" lang="ar">
                                      {ex.arabic}
                                    </p>
                                    <p className="text-xs text-muted-foreground">{ex.explanation}</p>
                                    <p className="text-xs text-accent mt-0.5">{ex.surah}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {/* Disclaimer */}
          <p className="text-xs text-muted-foreground text-center mt-8 max-w-md mx-auto">
            {t("tajweed.disclaimer")}
          </p>
        </div>
      </section>
    </Layout>
  );
};

export default TajweedPage;
