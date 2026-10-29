import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, BookOpen, Lightbulb, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

export interface ProphetStory {
  id: string;
  name: string;
  arabicName: string;
  title: string;
  summary: string;
  story: string;
  lessons: string[];
  quranMention: string;
}

const KidsProphetStories = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const prophets = useMemo(() => {
    const data = t("kids.prophetStoriesData", { returnObjects: true });
    return Array.isArray(data) ? (data as ProphetStory[]) : [];
  }, [t, i18n.language]);

  const selected = prophets.find((p) => p.id === selectedId) ?? null;

  if (selected) {
    return (
      <AnimatePresence mode="wait">
        <motion.article
          key={selected.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="space-y-5"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => {
              setSelectedId(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {t("kids.backToProphets")}
          </Button>

          <div className="islamic-card rounded-2xl border border-border p-5 sm:p-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent">
                  {selected.title}
                </p>
                <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                  {selected.name}
                </h2>
                <p className="mt-1 font-arabic text-xl text-primary" dir="rtl" lang="ar">
                  {selected.arabicName}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <BookOpen className="h-3.5 w-3.5" />
                {t("kids.readFullStory")}
              </span>
            </div>

            <div className="space-y-4 text-base leading-relaxed text-foreground/90">
              {selected.story.split("\n\n").map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {selected.lessons?.length > 0 && (
              <div className="mt-8 rounded-xl border border-accent/20 bg-accent/5 p-4 sm:p-5">
                <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-foreground">
                  <Lightbulb className="h-5 w-5 text-accent" />
                  {t("kids.whatWeLearn")}
                </h3>
                <ul className="space-y-2">
                  {selected.lessons.map((lesson, i) => (
                    <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span>{lesson}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selected.quranMention && (
              <p className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{t("kids.inTheQuran")}: </span>
                {selected.quranMention}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {(() => {
              const currentIdx = prophets.findIndex((x) => x.id === selected.id);
              const prev = currentIdx > 0 ? prophets[currentIdx - 1] : null;
              const next = currentIdx < prophets.length - 1 ? prophets[currentIdx + 1] : null;
              return (
                <>
                  {prev && (
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1 sm:flex-none"
                      onClick={() => {
                        setSelectedId(prev.id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      <ArrowLeft className="me-1 h-4 w-4 rtl:rotate-180" />
                      {prev.name}
                    </Button>
                  )}
                  {next && (
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1 sm:flex-none ms-auto"
                      onClick={() => {
                        setSelectedId(next.id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      {next.name}
                      <ArrowLeft className="ms-1 h-4 w-4 rotate-180 rtl:rotate-0" />
                    </Button>
                  )}
                </>
              );
            })()}
          </div>
        </motion.article>
      </AnimatePresence>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {t("kids.prophetsCount", { count: prophets.length })}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {prophets.map((story, i) => (
          <motion.button
            type="button"
            key={story.id || i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.03, 0.4) }}
            onClick={() => {
              setSelectedId(story.id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="islamic-card rounded-xl border border-border p-5 text-start transition-colors hover:border-primary/40 hover:bg-primary/5"
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h4 className="font-display text-lg font-bold text-foreground">{story.name}</h4>
                <p
                  className={`font-arabic text-sm text-primary/80 ${isArabic ? "" : "mt-0.5"}`}
                  dir="rtl"
                  lang="ar"
                >
                  {story.arabicName}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                {i + 1}
              </span>
            </div>
            <p className="mb-1 text-xs font-medium text-accent">{story.title}</p>
            <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {story.summary}
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
              <BookOpen className="h-3.5 w-3.5" />
              {t("kids.readFullStory")}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default KidsProphetStories;
