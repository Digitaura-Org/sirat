import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Volume2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicQuiz from "@/components/IslamicQuiz";
import MiniGames from "@/components/MiniGames";
import { Button } from "@/components/ui/button";
import { useArabicSpeech } from "@/hooks/useArabicSpeech";
import { getKidsActivity, KidsActivityKey } from "@/lib/kidsActivities";

const KidsActivityPage = () => {
  const { activityKey = "" } = useParams<{ activityKey: string }>();
  const activity = getKidsActivity(activityKey);
  const { t } = useTranslation();
  const { speak, speakingId } = useArabicSpeech();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activityKey]);

  if (!activity) {
    return <Navigate to="/kids" replace />;
  }

  const prophetStories = t("kids.prophetStoriesData", { returnObjects: true }) as {
    name: string;
    summary: string;
  }[];
  const companionStories = t("kids.companionStoriesData", { returnObjects: true }) as {
    name: string;
    summary: string;
  }[];
  const arabicLetters = t("kids.arabicLettersData", { returnObjects: true }) as {
    letter: string;
    name: string;
    word: string;
  }[];
  const duas = t("kids.duasData", { returnObjects: true }) as {
    title: string;
    arabic: string;
    translation: string;
  }[];

  const renderContent = (key: KidsActivityKey) => {
    switch (key) {
      case "prophets":
        return (
          <div className="grid sm:grid-cols-2 gap-4">
            {prophetStories.map((story, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="islamic-card border border-border rounded-xl p-5"
              >
                <h4 className="font-display text-lg font-bold text-foreground mb-1">{story.name}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{story.summary}</p>
              </motion.div>
            ))}
          </div>
        );
      case "companions":
        return (
          <div className="grid sm:grid-cols-2 gap-4">
            {companionStories.map((story, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="islamic-card border border-border rounded-xl p-5"
              >
                <h4 className="font-display text-lg font-bold text-foreground mb-1">{story.name}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{story.summary}</p>
              </motion.div>
            ))}
          </div>
        );
      case "arabic":
        return (
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
            {arabicLetters.map((item, i) => {
              const letterId = `letter-${i}`;
              const isSpeaking = speakingId === letterId;
              return (
                <motion.button
                  type="button"
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.02 }}
                  onClick={() => {
                    // Speak letter + name for clearer kids pronunciation
                    const phrase = `${item.letter}. ${item.name}`;
                    speak(phrase, letterId);
                  }}
                  className={`islamic-card border rounded-xl p-3 text-center hover-lift cursor-pointer group transition-colors ${
                    isSpeaking
                      ? "border-accent bg-accent/10 ring-2 ring-accent/30"
                      : "border-border"
                  }`}
                  aria-label={`Listen to ${item.name}`}
                  title={`Listen: ${item.name}`}
                >
                  <span className="font-arabic text-3xl font-bold text-primary block">{item.letter}</span>
                  <span className="text-xs font-semibold text-foreground block mt-1">{item.name}</span>
                  <span className="text-[10px] text-muted-foreground block mt-0.5">{item.word}</span>
                  <Volume2
                    className={`w-3.5 h-3.5 mx-auto mt-1.5 transition-colors ${
                      isSpeaking
                        ? "text-accent animate-pulse"
                        : "text-muted-foreground/40 group-hover:text-accent"
                    }`}
                  />
                </motion.button>
              );
            })}
          </div>
        );
      case "duas":
        return (
          <div className="grid sm:grid-cols-2 gap-4">
            {duas.map((dua, i) => {
              const duaId = `dua-${i}`;
              const isSpeaking = speakingId === duaId;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`islamic-card border rounded-xl p-5 transition-colors ${
                    isSpeaking ? "border-accent ring-2 ring-accent/30" : "border-border"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-base font-bold text-accent mb-2">{dua.title}</h4>
                    <button
                      type="button"
                      onClick={() => speak(dua.arabic, duaId)}
                      className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        isSpeaking
                          ? "bg-accent text-accent-foreground animate-pulse"
                          : "bg-accent/10 text-accent hover:bg-accent/20"
                      }`}
                      aria-label={`Listen to ${dua.title}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p
                    className="font-arabic text-lg text-foreground leading-loose mb-2"
                    dir="rtl"
                    lang="ar"
                  >
                    {dua.arabic}
                  </p>
                  <p className="text-sm text-muted-foreground italic">{dua.translation}</p>
                </motion.div>
              );
            })}
          </div>
        );
      case "quizzes":
        return <IslamicQuiz />;
      case "games":
        return <MiniGames />;
      default:
        return null;
    }
  };

  return (
    <Layout>
      <section className="py-10 md:py-14 islamic-geo-pattern min-h-screen">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex items-start gap-3 mb-8">
            <Button variant="outline" size="icon" asChild className="shrink-0 mt-1">
              <Link to="/kids" aria-label={t("kids.backToKids")}>
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </Button>
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <div
                  className={`w-11 h-11 rounded-xl ${activity.color} flex items-center justify-center text-primary-foreground shadow-sm`}
                >
                  {activity.icon}
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                  {t(activity.badgeKey)}
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
                {t(activity.titleKey)}
              </h1>
              <p className="font-arabic text-lg text-accent/80 mt-1" dir="rtl" lang="ar">
                {activity.arabicHeader}
              </p>
              <p className="text-muted-foreground mt-2 max-w-2xl">{t(activity.descriptionKey)}</p>
            </div>
          </div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            {renderContent(activity.key)}
          </motion.div>
        </div>
      </section>
    </Layout>
  );
};

export default KidsActivityPage;
