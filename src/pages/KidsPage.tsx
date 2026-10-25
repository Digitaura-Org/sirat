import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, HelpCircle, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicQuiz from "@/components/IslamicQuiz";
import kidsImg from "@/assets/kids-learning.png";
import { KIDS_ACTIVITIES } from "@/lib/kidsActivities";

const KidsPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  return (
    <Layout>
      <section className="py-16 bg-secondary islamic-stars-pattern relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <motion.div initial={{ opacity: 0, x: isArabic ? 30 : -30 }} animate={{ opacity: 1, x: 0 }}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/20 text-accent text-sm font-semibold mb-4">
                <Sparkles className="w-4 h-4" /> {t("kids.funAndLearning")}
              </span>
              <h1 className="font-display text-5xl font-bold text-foreground mb-3">{t("kids.heroTitle")}</h1>
              <p className="font-arabic text-lg text-accent/80 mb-3" dir="rtl" lang="ar">عَلِّمُوا أَوْلَادَكُمْ</p>
              <p className="text-muted-foreground leading-relaxed text-lg">{t("kids.heroSubtitle")}</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center">
              <img src={kidsImg} alt="Kids learning" className="w-72 animate-float drop-shadow-xl" />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-20 islamic-geo-pattern">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="font-display text-4xl font-bold text-foreground mb-2">{t("kids.chooseAdventure")}</h2>
            <div className="ornamental-divider max-w-xs mx-auto"><span className="text-accent text-sm">✦</span></div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {KIDS_ACTIVITIES.map((act, i) => (
              <motion.div
                key={act.key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Link
                  to={act.path}
                  className="islamic-card border-2 border-border rounded-2xl p-6 transition-colors hover:border-accent/50 cursor-pointer group block h-full"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl ${act.color} flex items-center justify-center text-primary-foreground shadow-sm shrink-0`}
                    >
                      {act.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                        {t(act.titleKey)}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{t(act.descriptionKey)}</p>
                    </div>
                    <span className="inline-block px-3 py-1 rounded-full bg-muted text-xs font-semibold text-muted-foreground shrink-0">
                      {t(act.badgeKey)}
                    </span>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary shrink-0 rtl:rotate-180 transition-colors" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-secondary islamic-stars-pattern">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/20 text-accent text-sm font-semibold mb-4">
              <HelpCircle className="w-4 h-4" /> {t("kids.testKnowledge")}
            </span>
            <h2 className="font-display text-4xl font-bold text-foreground">{t("kids.quizTitle")}</h2>
            <p className="text-muted-foreground mt-2">{t("kids.quizSubtitle")}</p>
            <div className="ornamental-divider max-w-xs mx-auto mt-2"><span className="text-accent text-sm">✦</span></div>
            <Link
              to="/kids/quizzes"
              className="inline-flex items-center gap-2 mt-4 text-sm font-semibold text-primary hover:underline"
            >
              {t("kids.openQuizzesPage")} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </motion.div>
          <IslamicQuiz />
        </div>
      </section>
    </Layout>
  );
};

export default KidsPage;
