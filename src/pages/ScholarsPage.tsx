import { useMemo } from "react";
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
  eraAr?: string;
  title: string;
  titleAr?: string;
  arabic: string;
  bio: string;
  bioAr?: string;
  contributions: string[];
  contributionsAr?: string[];
}

const ScholarsPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");

  const i18nScholars = useMemo(() => {
    const items = t("scholarsPage.items", { returnObjects: true });
    return Array.isArray(items) ? (items as Scholar[]) : [];
  }, [t, i18n.language]);

  const { data: apiScholars = [] } = useContent<Scholar>("scholars", i18nScholars);

  const scholars = useMemo(() => {
    const byId = Object.fromEntries(i18nScholars.map((s) => [s.id, s]));
    const source = apiScholars.length ? apiScholars : i18nScholars;

    return source.map((scholar) => {
      const localized = byId[scholar.id];

      // Prefer language pack for known scholars; otherwise use CMS bilingual fields
      const name = localized
        ? localized.name
        : isArabic
          ? scholar.arabic || scholar.name
          : scholar.name;
      const title = localized
        ? localized.title
        : isArabic
          ? scholar.titleAr || scholar.title
          : scholar.title;
      const era = localized
        ? localized.era
        : isArabic
          ? scholar.eraAr || scholar.era
          : scholar.era;
      const bio = localized
        ? localized.bio
        : isArabic
          ? scholar.bioAr || scholar.bio
          : scholar.bio;
      const contributions = localized
        ? localized.contributions || []
        : isArabic
          ? scholar.contributionsAr?.length
            ? scholar.contributionsAr
            : scholar.contributions || []
          : scholar.contributions || [];
      const arabic = localized?.arabic || scholar.arabic || "";

      return {
        ...scholar,
        displayName: name,
        displayTitle: title,
        displayEra: era,
        displayBio: bio,
        displayContributions: contributions,
        arabic,
      };
    });
  }, [apiScholars, i18nScholars, isArabic]);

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
              <motion.div
                key={scholar.id || scholar.displayName}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="islamic-card overflow-hidden hover-lift group"
              >
                <div className="h-1.5 gradient-hero" />
                <div className="p-4 md:p-6">
                  {!isArabic && scholar.arabic ? (
                    <p
                      className="font-arabic text-base md:text-lg text-accent/60 text-right mb-1.5 md:mb-2"
                      dir="rtl"
                      lang="ar"
                    >
                      {scholar.arabic}
                    </p>
                  ) : null}

                  <div className="flex items-start justify-between gap-2 mb-2 md:mb-3">
                    <div className="min-w-0">
                      <h3
                        className={`font-display text-base md:text-xl font-bold text-foreground group-hover:text-primary transition-colors truncate ${
                          isArabic ? "font-arabic" : ""
                        }`}
                        dir={isArabic ? "rtl" : undefined}
                        lang={isArabic ? "ar" : undefined}
                      >
                        {scholar.displayName}
                      </h3>
                      <p
                        className="text-[11px] md:text-xs text-accent font-semibold"
                        dir={isArabic ? "rtl" : undefined}
                      >
                        {scholar.displayTitle}
                      </p>
                    </div>
                    <span
                      className="text-[10px] md:text-xs text-muted-foreground bg-muted px-2 md:px-2.5 py-0.5 md:py-1 rounded-full shrink-0"
                      dir={isArabic ? "rtl" : undefined}
                    >
                      {scholar.displayEra}
                    </span>
                  </div>

                  <p
                    className="text-xs md:text-sm text-muted-foreground leading-relaxed mb-3 md:mb-4"
                    dir={isArabic ? "rtl" : undefined}
                    lang={isArabic ? "ar" : undefined}
                  >
                    {scholar.displayBio}
                  </p>

                  <div>
                    <p className="text-[11px] md:text-xs font-semibold text-foreground mb-1.5 md:mb-2 flex items-center gap-1">
                      <BookOpen className="w-3 h-3 md:w-3.5 md:h-3.5" />{" "}
                      {t("scholarsPage.keyContributions")}
                    </p>
                    <div className="flex flex-wrap gap-1 md:gap-1.5">
                      {scholar.displayContributions.map((c) => (
                        <span
                          key={c}
                          className="text-[10px] md:text-xs px-2 md:px-2.5 py-0.5 md:py-1 rounded-full bg-primary/10 text-primary"
                          dir={isArabic ? "rtl" : undefined}
                        >
                          {c}
                        </span>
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
