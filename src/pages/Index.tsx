import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  BookOpen, Clock, Baby, Play, BookMarked, Users, Lightbulb, ArrowRight, Star
} from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import SectionCard from "@/components/SectionCard";
import PrayerTimes from "@/components/PrayerTimes";
import VerseOfTheDay from "@/components/VerseOfTheDay";
import QiblaCompass from "@/components/QiblaCompass";
import heroBg from "@/assets/hero-bg.jpg";
import kidsImg from "@/assets/kids-learning.png";
import { useContent, useSettings } from "@/hooks/useContent";

interface DailyItem {
  id?: string;
  category: string;
  text: string;
  arabic: string;
  source: string;
}

interface SiteSettings {
  hero?: {
    badge?: string;
    title?: string;
    titleHighlight?: string;
    arabicVerse?: string;
    subtitle?: string;
  };
}

const Index = () => {
  const { t } = useTranslation();
  const { data: settings } = useSettings<SiteSettings>();
  const hero = settings?.hero;

  const sections = [
    { icon: <BookOpen className="w-6 h-6" />, title: t("sections.learnIslam"), description: t("sections.learnIslamDesc"), link: "/learn" },
    { icon: <Clock className="w-6 h-6" />, title: t("sections.timeline"), description: t("sections.timelineDesc"), link: "/timeline" },
    { icon: <Baby className="w-6 h-6" />, title: t("sections.kidsZone"), description: t("sections.kidsZoneDesc"), link: "/kids" },
    { icon: <Play className="w-6 h-6" />, title: t("sections.animations"), description: t("sections.animationsDesc"), link: "/animations" },
    { icon: <BookMarked className="w-6 h-6" />, title: t("sections.quran"), description: t("sections.quranDesc"), link: "/quran" },
    { icon: <Users className="w-6 h-6" />, title: t("sections.scholars"), description: t("sections.scholarsDesc"), link: "/scholars" },
  ];

  const fallbackKnowledge: DailyItem[] = [
    { category: t("dailyKnowledge.hadithCategory"), text: "\"The best among you are those who learn the Quran and teach it.\"", arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", source: "Sahih al-Bukhari" },
    { category: t("dailyKnowledge.duaCategory"), text: "My Lord, increase me in knowledge.", arabic: "رَبِّ زِدْنِي عِلْمًا", source: "Quran 20:114" },
    { category: t("dailyKnowledge.reminderCategory"), text: "Seeking knowledge is an obligation upon every Muslim.", arabic: "طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ", source: "Ibn Majah" },
  ];

  const { data: dailyKnowledge = fallbackKnowledge } = useContent<DailyItem>("dailyKnowledge", fallbackKnowledge);

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden min-h-[85vh] flex items-center">
        <div className="absolute inset-0">
          <img src={heroBg} alt="Islamic geometric art" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/65 to-foreground/20 rtl:bg-gradient-to-l" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/20 text-accent text-sm font-medium mb-6 backdrop-blur-sm border border-accent/20">
                <Star className="w-4 h-4" /> {hero?.badge || t("hero.badge")}
              </span>
              <h1 className="font-display text-5xl md:text-7xl font-bold text-primary-foreground leading-tight mb-4">
                {hero?.title || t("hero.title")}{" "}
                <span className="text-gradient-gold">{hero?.titleHighlight || t("hero.titleHighlight")}</span>
              </h1>
              <p className="font-arabic text-xl text-accent/90 mb-4" dir="rtl" lang="ar">
                {hero?.arabicVerse || t("hero.arabicVerse")}
              </p>
              <p className="text-lg text-primary-foreground/80 leading-relaxed mb-8 max-w-lg">
                {hero?.subtitle || t("hero.subtitle")}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/learn"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg gradient-gold text-accent-foreground font-semibold hover:opacity-90 transition-opacity shadow-lg"
                >
                  {t("hero.startLearning")} <ArrowRight className="w-5 h-5 rtl:rotate-180" />
                </Link>
                <Link
                  to="/kids"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-foreground/10 text-primary-foreground border border-primary-foreground/20 font-semibold hover:bg-primary-foreground/20 transition-colors backdrop-blur-sm"
                >
                  {t("hero.kidsZone")} <Baby className="w-5 h-5" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* Prayer Times & Sections Grid */}
      <section className="py-20 islamic-pattern relative">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1 space-y-6">
              <PrayerTimes />
              <QiblaCompass />
              <VerseOfTheDay />
            </div>
            <div className="lg:col-span-3">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-14"
              >
                <div className="flex justify-center mb-4">
                  <svg width="120" height="24" viewBox="0 0 120 24" className="text-accent">
                    <path d="M0 12 Q15 0 30 12 Q45 24 60 12 Q75 0 90 12 Q105 24 120 12" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
                    <circle cx="60" cy="12" r="3" fill="currentColor" opacity="0.6" />
                  </svg>
                </div>
                <h2 className="font-display text-4xl font-bold text-foreground mb-3">{t("sections.exploreTitle")}</h2>
                <p className="text-muted-foreground max-w-md mx-auto">{t("sections.exploreSubtitle")}</p>
                <div className="ornamental-divider max-w-xs mx-auto mt-4">
                  <span className="text-accent text-sm">✦</span>
                </div>
              </motion.div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {sections.map((s, i) => (
                  <SectionCard key={s.title} {...s} delay={i * 0.1} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Kids Preview */}
      <section className="py-20 bg-secondary islamic-stars-pattern">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-accent font-semibold text-sm uppercase tracking-wider">{t("kids.forYoungMinds")}</span>
              <h2 className="font-display text-4xl font-bold text-foreground mt-2 mb-4">{t("kids.title")}</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">{t("kids.description")}</p>
              <Link
                to="/kids"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity shadow-md"
              >
                {t("kids.enterKidsZone")} <ArrowRight className="w-5 h-5 rtl:rotate-180" />
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex justify-center"
            >
              <img src={kidsImg} alt="Kids learning Islam" className="w-80 animate-float drop-shadow-xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Daily Knowledge */}
      <section className="py-20 islamic-geo-pattern">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <Lightbulb className="w-8 h-8 text-accent mx-auto mb-3" />
            <h2 className="font-display text-4xl font-bold text-foreground mb-3">{t("dailyKnowledge.title")}</h2>
            <div className="ornamental-divider max-w-xs mx-auto">
              <span className="text-accent text-sm">✦</span>
            </div>
          </motion.div>
          <div className="grid sm:grid-cols-3 gap-6">
            {dailyKnowledge.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="islamic-card p-6 text-center group hover-lift"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-4">
                  {item.category}
                </span>
                <p className="font-arabic text-xl text-accent mb-3 leading-relaxed" dir="rtl" lang="ar">
                  {item.arabic}
                </p>
                <p className="font-display text-base text-foreground leading-relaxed mb-3">{item.text}</p>
                <p className="text-sm text-muted-foreground">— {item.source}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
