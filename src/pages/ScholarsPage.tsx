import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { useContent } from "@/hooks/useContent";

interface Scholar {
  id: string;
  name: string;
  era: string;
  title: string;
  arabic: string;
  bio: string;
  contributions: string[];
}

const fallbackScholars: Scholar[] = [
  { id: "abu-hanifa", name: "Imam Abu Hanifa", era: "699–767 CE", title: "The Great Imam", arabic: "أبو حنيفة النعمان", bio: "Founder of the Hanafi school of Islamic jurisprudence, known for his use of reason and analogy in Fiqh.", contributions: ["Hanafi Fiqh", "Systematic jurisprudence", "Rational legal theory"] },
  { id: "malik", name: "Imam Malik ibn Anas", era: "711–795 CE", title: "Imam of Madinah", arabic: "مالك بن أنس", bio: "Compiled Al-Muwatta, one of the earliest hadith collections, and founded the Maliki school.", contributions: ["Al-Muwatta", "Maliki Fiqh", "Practice of Madinah as legal source"] },
  { id: "shafii", name: "Imam ash-Shafi'i", era: "767–820 CE", title: "Father of Usul al-Fiqh", arabic: "محمد بن إدريس الشافعي", bio: "Systematized Islamic legal methodology and founded the Shafi'i school of thought.", contributions: ["Ar-Risala", "Usul al-Fiqh methodology", "Shafi'i Fiqh"] },
  { id: "ahmad", name: "Imam Ahmad ibn Hanbal", era: "780–855 CE", title: "Imam of Ahl al-Hadith", arabic: "أحمد بن حنبل", bio: "Compiled the Musnad, one of the largest hadith collections, and founded the Hanbali school.", contributions: ["Musnad Ahmad", "Hanbali Fiqh", "Stood firm during the Mihna"] },
  { id: "bukhari", name: "Imam al-Bukhari", era: "810–870 CE", title: "Amir al-Mu'minin fil-Hadith", arabic: "محمد بن إسماعيل البخاري", bio: "Compiled Sahih al-Bukhari, universally regarded as the most authentic hadith collection.", contributions: ["Sahih al-Bukhari", "Hadith criticism methodology"] },
  { id: "ibn-taymiyyah", name: "Ibn Taymiyyah", era: "1263–1328 CE", title: "Shaykh al-Islam", arabic: "ابن تيمية", bio: "Prolific scholar known for his extensive writings on theology, jurisprudence, and refutations.", contributions: ["Majmu' al-Fatawa", "Revival of Salafi thought", "Theological works"] },
];

const ScholarsPage = () => {
  const { t } = useTranslation();
  const { data: scholars = fallbackScholars } = useContent<Scholar>("scholars", fallbackScholars);

  return (
    <Layout>
      <section className="py-10 md:py-16 islamic-pattern">
        <div className="container mx-auto px-3 md:px-4">
          <IslamicHeader
            title={t("scholarsPage.title")}
            subtitle={t("scholarsPage.subtitle")}
            arabicText="الْعُلَمَاءُ وَرَثَةُ الأَنْبِيَاءِ"
            className="mb-10 md:mb-16"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {scholars.map((scholar, i) => (
              <motion.div key={scholar.id || scholar.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="islamic-card overflow-hidden hover-lift group">
                <div className="h-1.5 gradient-hero" />
                <div className="p-4 md:p-6">
                  <p className="font-arabic text-base md:text-lg text-accent/60 text-right mb-1.5 md:mb-2" dir="rtl" lang="ar">{scholar.arabic}</p>
                  <div className="flex items-start justify-between gap-2 mb-2 md:mb-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-base md:text-xl font-bold text-foreground group-hover:text-primary transition-colors truncate">{scholar.name}</h3>
                      <p className="text-[11px] md:text-xs text-accent font-semibold">{scholar.title}</p>
                    </div>
                    <span className="text-[10px] md:text-xs text-muted-foreground bg-muted px-2 md:px-2.5 py-0.5 md:py-1 rounded-full shrink-0">{scholar.era}</span>
                  </div>
                  <p className="text-xs md:text-sm text-muted-foreground leading-relaxed mb-3 md:mb-4">{scholar.bio}</p>
                  <div>
                    <p className="text-[11px] md:text-xs font-semibold text-foreground mb-1.5 md:mb-2 flex items-center gap-1">
                      <BookOpen className="w-3 h-3 md:w-3.5 md:h-3.5" /> {t("scholarsPage.keyContributions")}
                    </p>
                    <div className="flex flex-wrap gap-1 md:gap-1.5">
                      {(scholar.contributions || []).map((c) => (
                        <span key={c} className="text-[10px] md:text-xs px-2 md:px-2.5 py-0.5 md:py-1 rounded-full bg-primary/10 text-primary">{c}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ScholarsPage;
