import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Flame, Star, CheckCircle2, Award, Target, BookOpen, Heart, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface Challenge {
  id: string;
  title: string;
  description: string;
  type: "quiz" | "action" | "reflection";
  points: number;
  icon: "book" | "heart" | "star" | "target";
  question?: string;
  options?: string[];
  correctAnswer?: number;
}

interface UserProgress {
  completedToday: string[];
  streak: number;
  lastDate: string;
  totalPoints: number;
  badges: string[];
  history: Record<string, string[]>;
}

const BADGE_IDS = ["first_step", "on_fire", "dedicated", "scholar", "master"] as const;
const BADGE_META = [
  { id: "first_step", icon: Star, requirement: 1, color: "text-accent" },
  { id: "on_fire", icon: Flame, requirement: 3, color: "text-destructive" },
  { id: "dedicated", icon: Trophy, requirement: 7, color: "text-accent" },
  { id: "scholar", icon: Award, requirement: 200, color: "text-primary" },
  { id: "master", icon: Sparkles, requirement: 500, color: "text-primary" },
] as const;

const getToday = () => new Date().toISOString().split("T")[0];
const getDayOfWeek = () => String(new Date().getDay());

const DailyChallengePage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem("daily-challenge-progress");
    if (saved) {
      const parsed = JSON.parse(saved) as UserProgress;
      if (parsed.lastDate !== getToday()) {
        const dayDiff = Math.floor((Date.now() - new Date(parsed.lastDate).getTime()) / 86400000);
        return {
          ...parsed,
          completedToday: [],
          lastDate: getToday(),
          streak: dayDiff <= 1 ? parsed.streak : 0,
        };
      }
      return parsed;
    }
    return {
      completedToday: [],
      streak: 0,
      lastDate: getToday(),
      totalPoints: 0,
      badges: [],
      history: {},
    };
  });

  const [quizAnswer, setQuizAnswer] = useState<Record<string, number | null>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});
  const [showBadgeUnlock, setShowBadgeUnlock] = useState<string | null>(null);

  const todayChallenges = useMemo(() => {
    const all = t("dailyChallengePage.challenges", { returnObjects: true }) as Record<
      string,
      Challenge[]
    >;
    if (!all || typeof all !== "object") return [] as Challenge[];
    return all[getDayOfWeek()] || all["0"] || [];
  }, [t, i18n.language]);

  useEffect(() => {
    localStorage.setItem("daily-challenge-progress", JSON.stringify(progress));
  }, [progress]);

  const completeChallenge = (challenge: Challenge) => {
    if (progress.completedToday.includes(challenge.id)) return;

    const newCompleted = [...progress.completedToday, challenge.id];
    const allDone = newCompleted.length === todayChallenges.length;
    const newStreak =
      allDone && !progress.history[getToday()] ? progress.streak + 1 : progress.streak;
    const newPoints = progress.totalPoints + challenge.points;
    const newHistory = { ...progress.history, [getToday()]: newCompleted };

    const newBadges = [...progress.badges];
    if (newCompleted.length === 1 && !newBadges.includes("first_step")) {
      newBadges.push("first_step");
      setShowBadgeUnlock("first_step");
    }
    if (newStreak >= 3 && !newBadges.includes("on_fire")) {
      newBadges.push("on_fire");
      setShowBadgeUnlock("on_fire");
    }
    if (newStreak >= 7 && !newBadges.includes("dedicated")) {
      newBadges.push("dedicated");
      setShowBadgeUnlock("dedicated");
    }
    if (newPoints >= 200 && !newBadges.includes("scholar")) {
      newBadges.push("scholar");
      setShowBadgeUnlock("scholar");
    }
    if (newPoints >= 500 && !newBadges.includes("master")) {
      newBadges.push("master");
      setShowBadgeUnlock("master");
    }

    setProgress({
      completedToday: newCompleted,
      streak: newStreak,
      lastDate: getToday(),
      totalPoints: newPoints,
      badges: newBadges,
      history: newHistory,
    });
  };

  const handleQuizSubmit = (challenge: Challenge) => {
    setQuizSubmitted((prev) => ({ ...prev, [challenge.id]: true }));
    if (quizAnswer[challenge.id] === challenge.correctAnswer) {
      completeChallenge(challenge);
    }
  };

  const completionPercent =
    todayChallenges.length > 0
      ? (progress.completedToday.length / todayChallenges.length) * 100
      : 0;
  const IconMap = { book: BookOpen, heart: Heart, star: Star, target: Target };

  const stats = [
    {
      icon: Flame,
      label: t("dailyChallengePage.streak"),
      value: `${progress.streak} ${t("dailyChallengePage.days")}`,
      color: "text-destructive",
    },
    {
      icon: Trophy,
      label: t("dailyChallengePage.points"),
      value: progress.totalPoints.toString(),
      color: "text-accent",
    },
    {
      icon: CheckCircle2,
      label: t("dailyChallengePage.today"),
      value: `${progress.completedToday.length}/${todayChallenges.length}`,
      color: "text-primary",
    },
    {
      icon: Award,
      label: t("dailyChallengePage.badges"),
      value: `${progress.badges.length}/${BADGE_IDS.length}`,
      color: "text-accent",
    },
  ];

  return (
    <Layout>
      <section className="py-10 md:py-16 islamic-pattern">
        <div className="container mx-auto px-4">
          <IslamicHeader
            title={t("dailyChallengePage.title")}
            subtitle={t("dailyChallengePage.subtitle")}
            arabicText={isArabic ? t("dailyChallengePage.arabicVerse") : undefined}
            className="mb-10"
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            {stats.map((stat) => (
              <motion.div key={stat.label} whileHover={{ scale: 1.02 }} className="islamic-card p-4 text-center">
                <stat.icon className={`w-6 h-6 mx-auto mb-1 ${stat.color}`} />
                <p className="text-xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="islamic-card p-4 mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">
                {t("dailyChallengePage.todaysProgress")}
              </span>
              <span className="text-sm text-muted-foreground">{Math.round(completionPercent)}%</span>
            </div>
            <Progress value={completionPercent} className="h-3" />
          </div>

          <div className="space-y-4 mb-10">
            {todayChallenges.map((challenge) => {
              const completed = progress.completedToday.includes(challenge.id);
              const ChallengeIcon = IconMap[challenge.icon] || Star;

              return (
                <motion.div
                  key={challenge.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`islamic-card p-5 transition-all ${completed ? "opacity-70 bg-primary/5" : ""}`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        completed ? "bg-primary/20" : "bg-primary/10"
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      ) : (
                        <ChallengeIcon className="w-5 h-5 text-primary" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3
                          className={`font-display font-bold ${
                            completed ? "line-through text-muted-foreground" : "text-foreground"
                          }`}
                        >
                          {challenge.title}
                        </h3>
                        <Badge variant="outline" className="text-xs">
                          {challenge.points} {t("dailyChallengePage.pts")}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {t(`dailyChallengePage.${challenge.type}`)}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{challenge.description}</p>

                      {challenge.type === "quiz" && !completed && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-foreground">{challenge.question}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {challenge.options?.map((opt, idx) => (
                              <button
                                key={idx}
                                onClick={() =>
                                  !quizSubmitted[challenge.id] &&
                                  setQuizAnswer((p) => ({ ...p, [challenge.id]: idx }))
                                }
                                className={`text-start px-3 py-2 rounded-lg border text-sm transition-colors ${
                                  quizSubmitted[challenge.id]
                                    ? idx === challenge.correctAnswer
                                      ? "border-primary bg-primary/10 text-primary"
                                      : quizAnswer[challenge.id] === idx
                                        ? "border-destructive bg-destructive/10 text-destructive"
                                        : "border-border text-muted-foreground"
                                    : quizAnswer[challenge.id] === idx
                                      ? "border-primary bg-primary/5"
                                      : "border-border hover:border-primary/50"
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                          {!quizSubmitted[challenge.id] && quizAnswer[challenge.id] != null && (
                            <Button size="sm" onClick={() => handleQuizSubmit(challenge)}>
                              {t("dailyChallengePage.submitAnswer")}
                            </Button>
                          )}
                          {quizSubmitted[challenge.id] &&
                            quizAnswer[challenge.id] !== challenge.correctAnswer && (
                              <p className="text-xs text-destructive">
                                {t("dailyChallengePage.incorrect")}{" "}
                                {challenge.options?.[challenge.correctAnswer!]}
                              </p>
                            )}
                        </div>
                      )}

                      {challenge.type !== "quiz" && !completed && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => completeChallenge(challenge)}
                          className="gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> {t("dailyChallengePage.markComplete")}
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="islamic-card p-6">
            <h3 className="font-display text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-accent" /> {t("dailyChallengePage.badges")}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {BADGE_META.map((badge) => {
                const unlocked = progress.badges.includes(badge.id);
                return (
                  <motion.div
                    key={badge.id}
                    whileHover={{ scale: 1.05 }}
                    className={`text-center p-3 rounded-xl border transition-all ${
                      unlocked ? "border-accent/50 bg-accent/5" : "border-border opacity-40 grayscale"
                    }`}
                  >
                    <badge.icon
                      className={`w-8 h-8 mx-auto mb-1.5 ${
                        unlocked ? badge.color : "text-muted-foreground"
                      }`}
                    />
                    <p className="text-xs font-semibold text-foreground">
                      {t(`dailyChallengePage.badgeLabels.${badge.id}`)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {t(`dailyChallengePage.badgeDescriptions.${badge.id}`)}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <AnimatePresence>
            {showBadgeUnlock && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
                onClick={() => setShowBadgeUnlock(null)}
              >
                <motion.div
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.5 }}
                  className="bg-card p-8 rounded-2xl text-center shadow-2xl max-w-xs mx-4"
                >
                  <Sparkles className="w-12 h-12 text-accent mx-auto mb-3 animate-pulse" />
                  <h3 className="text-xl font-bold text-foreground mb-1">
                    {t("dailyChallengePage.badgeUnlocked")}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t(`dailyChallengePage.badgeLabels.${showBadgeUnlock}`)}
                  </p>
                  <Button className="mt-4" onClick={() => setShowBadgeUnlock(null)}>
                    {t("dailyChallengePage.awesome")}
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </Layout>
  );
};

export default DailyChallengePage;
