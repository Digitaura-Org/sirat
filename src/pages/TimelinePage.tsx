import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";

const TimelinePage = () => {
  const { t } = useTranslation();

  const eras = [
    { period: t("timeline.preIslamic"), year: t("timeline.preIslamicYear"), arabic: "الجاهلية", description: t("timeline.preIslamicDesc"), color: "bg-sand-dark", events: t("timeline.preIslamicEvents", { returnObjects: true }) as string[] },
    { period: t("timeline.prophetLife"), year: t("timeline.prophetLifeYear"), arabic: "السيرة النبوية", description: t("timeline.prophetLifeDesc"), color: "bg-primary", events: t("timeline.prophetLifeEvents", { returnObjects: true }) as string[] },
    { period: t("timeline.khulafa"), year: t("timeline.khulafaYear"), arabic: "الخلفاء الراشدون", description: t("timeline.khulafaDesc"), color: "bg-emerald-light", events: t("timeline.khulafaEvents", { returnObjects: true }) as string[] },
    { period: t("timeline.umayyad"), year: t("timeline.umayyadYear"), arabic: "الأمويون والعباسيون", description: t("timeline.umayyadDesc"), color: "bg-accent", events: t("timeline.umayyadEvents", { returnObjects: true }) as string[] },
    { period: t("timeline.ottoman"), year: t("timeline.ottomanYear"), arabic: "الدولة العثمانية", description: t("timeline.ottomanDesc"), color: "bg-warm-brown", events: t("timeline.ottomanEvents", { returnObjects: true }) as string[] },
    { period: t("timeline.modern"), year: t("timeline.modernYear"), arabic: "العالم الإسلامي الحديث", description: t("timeline.modernDesc"), color: "bg-primary", events: t("timeline.modernEvents", { returnObjects: true }) as string[] },
  ];

  return (
    <Layout>
      <section className="py-10 md:py-16 islamic-pattern">
        <div className="container mx-auto px-4">
          <IslamicHeader
            title={t("timeline.title")}
            subtitle={t("timeline.subtitle")}
            arabicText="تِلْكَ أُمَّةٌ قَدْ خَلَتْ"
            className="mb-10 md:mb-16"
          />
          <div className="relative">
            {/* Desktop center line */}
            <div className="absolute left-1/2 transform -translate-x-px top-0 bottom-0 w-0.5 hidden md:block"
              style={{ background: 'linear-gradient(to bottom, hsl(var(--gold)), hsl(var(--emerald)), hsl(var(--gold)))' }}
            />
            {/* Mobile left line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 md:hidden"
              style={{ background: 'linear-gradient(to bottom, hsl(var(--gold)), hsl(var(--emerald)), hsl(var(--gold)))' }}
            />
            <div className="space-y-8 md:space-y-12">
              {eras.map((era, i) => (
                <motion.div
                  key={era.period}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className={`relative flex items-start ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}
                >
                  {/* Mobile dot */}
                  <div className="md:hidden absolute left-4 top-6 transform -translate-x-1/2 w-4 h-4 rounded-full border-2 border-accent bg-background z-10 shadow-sm shrink-0" />

                  <div className="md:w-1/2 pl-10 md:pl-0 md:px-4 w-full">
                    <div className="islamic-card p-4 md:p-6 hover-lift">
                      <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3 flex-wrap">
                        <div className={`w-3 h-3 rounded-full ${era.color} shrink-0`} />
                        <span className="text-xs md:text-sm font-semibold text-accent">{era.year}</span>
                      </div>
                      <p className="font-arabic text-base md:text-lg text-accent/60 mb-1" dir="rtl" lang="ar">{era.arabic}</p>
                      <h3 className="font-display text-lg md:text-2xl font-bold text-foreground mb-2">{era.period}</h3>
                      <p className="text-muted-foreground text-xs md:text-sm leading-relaxed mb-3 md:mb-4">{era.description}</p>
                      <ul className="space-y-1 md:space-y-1.5">
                        {era.events.map((event) => (
                          <li key={event} className="flex items-start gap-2 text-xs md:text-sm text-muted-foreground">
                            <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
                            {event}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {/* Desktop center dot */}
                  <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 w-5 h-5 rounded-full border-2 border-accent bg-background z-10 shadow-sm animate-glow-pulse" style={{ top: '1.5rem' }} />
                  <div className="hidden md:block md:w-1/2" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default TimelinePage;
