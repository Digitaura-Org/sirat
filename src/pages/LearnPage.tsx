import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Shield, Heart, Users, Scale, Compass, ArrowRight, ArrowLeft, ChevronLeft, CheckCircle, Star, Trophy, XCircle, RotateCcw, HelpCircle, Bookmark, BookmarkCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useBookmarks } from "@/hooks/useBookmarks";

interface Lesson {
  title: string;
  content: string;
  arabic: string;
  keyPoints: string[];
  reference: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
}

type ModuleKey = "pillarsIslam" | "pillarsIman" | "fiqh" | "seerah" | "ethics" | "tafsir";

const lessonKeys: Record<ModuleKey, string> = {
  pillarsIslam: "learn.pillarsIslamLessons",
  pillarsIman: "learn.pillarsImanLessons",
  fiqh: "learn.fiqhLessons",
  seerah: "learn.seerahLessons",
  ethics: "learn.ethicsLessons",
  tafsir: "learn.tafsirLessons",
};

const LearnPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const [activeModule, setActiveModule] = useState<ModuleKey | null>(null);
  const [currentLesson, setCurrentLesson] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());
  const [showBookmarks, setShowBookmarks] = useState(false);
  const { bookmarks, isBookmarked, toggleBookmark } = useBookmarks();

  // Quiz state
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const categories: { key: ModuleKey; icon: React.ReactNode; title: string; description: string; color: string }[] = [
    { key: "pillarsIslam", icon: <Shield className="w-8 h-8" />, title: t("learn.pillarsIslam"), description: t("learn.pillarsIslamDesc"), color: "from-primary to-emerald-light" },
    { key: "pillarsIman", icon: <Heart className="w-8 h-8" />, title: t("learn.pillarsIman"), description: t("learn.pillarsImanDesc"), color: "from-accent to-gold-light" },
    { key: "fiqh", icon: <Scale className="w-8 h-8" />, title: t("learn.fiqh"), description: t("learn.fiqhDesc"), color: "from-emerald-light to-primary" },
    { key: "seerah", icon: <Users className="w-8 h-8" />, title: t("learn.seerah"), description: t("learn.seerahDesc"), color: "from-warm-brown to-accent" },
    { key: "ethics", icon: <Compass className="w-8 h-8" />, title: t("learn.ethics"), description: t("learn.ethicsDesc"), color: "from-primary to-accent" },
    { key: "tafsir", icon: <BookOpen className="w-8 h-8" />, title: t("learn.tafsir"), description: t("learn.tafsirDesc"), color: "from-accent to-emerald-light" },
  ];

  const getLessons = (key: ModuleKey): Lesson[] => t(lessonKeys[key], { returnObjects: true }) as Lesson[];
  const getQuiz = (key: ModuleKey): QuizQuestion[] => t(`learn.moduleQuizzes.${key}`, { returnObjects: true }) as QuizQuestion[];

  const openModule = (key: ModuleKey) => {
    setActiveModule(key);
    setCurrentLesson(0);
    setShowQuiz(false);
    resetQuiz();
  };

  const closeModule = () => {
    setActiveModule(null);
    setCurrentLesson(0);
    setShowQuiz(false);
    resetQuiz();
  };

  const markComplete = (moduleKey: ModuleKey, lessonIdx: number) => {
    setCompletedLessons(prev => new Set([...prev, `${moduleKey}-${lessonIdx}`]));
  };

  const handleNext = (lessons: Lesson[]) => {
    if (activeModule) markComplete(activeModule, currentLesson);
    if (currentLesson + 1 < lessons.length) {
      setCurrentLesson(i => i + 1);
    }
  };

  const handlePrev = () => {
    if (currentLesson > 0) setCurrentLesson(i => i - 1);
  };

  const startQuiz = () => {
    if (activeModule) markComplete(activeModule, currentLesson);
    resetQuiz();
    setShowQuiz(true);
  };

  const resetQuiz = () => {
    setQuizIdx(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  const handleQuizAnswer = (idx: number, questions: QuizQuestion[]) => {
    if (quizSelected !== null) return;
    setQuizSelected(idx);
    const isCorrect = idx === questions[quizIdx].correct;
    if (isCorrect) setQuizScore(s => s + 1);

    setTimeout(() => {
      if (quizIdx + 1 >= questions.length) {
        setQuizFinished(true);
        // Pass if >= 70%
        const finalScore = isCorrect ? quizScore + 1 : quizScore;
        if (finalScore / questions.length >= 0.7 && activeModule) {
          setCompletedModules(prev => new Set([...prev, activeModule]));
        }
      } else {
        setQuizIdx(i => i + 1);
        setQuizSelected(null);
      }
    }, 1200);
  };

  // ─── Quiz View ───
  const renderQuiz = (cat: typeof categories[0]) => {
    if (!activeModule) return null;
    const questions = getQuiz(activeModule);
    const passed = quizScore / questions.length >= 0.7;

    if (quizFinished) {
      const pct = Math.round((quizScore / questions.length) * 100);
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      return (
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="islamic-card border-2 border-border rounded-xl md:rounded-2xl p-5 md:p-8 text-center max-w-md mx-auto">
          <motion.div initial={{ rotate: -20, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", delay: 0.2 }}>
            <Trophy className={`w-12 h-12 md:w-16 md:h-16 mx-auto mb-3 md:mb-4 ${passed ? "text-accent" : "text-muted-foreground"}`} />
          </motion.div>
          <h3 className="font-display text-xl md:text-2xl font-bold text-foreground mb-2">{t("learn.quizComplete")}</h3>
          <p className="text-muted-foreground mb-2 text-sm md:text-base">{t("learn.quizScore")}: <span className="font-bold text-foreground">{quizScore}/{questions.length}</span> ({pct}%)</p>
          <div className="flex justify-center gap-1 mb-3 md:mb-4">
            {[1, 2, 3].map(s => (
              <motion.div key={s} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + s * 0.15 }}>
                <Star className={`w-6 h-6 md:w-7 md:h-7 ${s <= stars ? "text-accent fill-accent" : "text-muted"}`} />
              </motion.div>
            ))}
          </div>
          <p className={`text-xs md:text-sm mb-4 md:mb-6 ${passed ? "text-primary" : "text-destructive"}`}>
            {passed ? t("learn.quizPassed") : t("learn.quizFailed")}
          </p>
          <div className="flex gap-2 md:gap-3 justify-center flex-wrap">
            {!passed && (
              <Button variant="outline" size="sm" onClick={() => { resetQuiz(); }} className="gap-1.5 md:gap-2 text-xs md:text-sm">
                <RotateCcw className="w-3.5 h-3.5 md:w-4 md:h-4" /> {t("learn.quizRetry")}
              </Button>
            )}
            <Button size="sm" onClick={closeModule} className="gap-1.5 md:gap-2 text-xs md:text-sm">
              <CheckCircle className="w-3.5 h-3.5 md:w-4 md:h-4" /> {t("learn.backToModules")}
            </Button>
          </div>
        </motion.div>
      );
    }

    const q = questions[quizIdx];
    return (
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-2 text-xs md:text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5 md:gap-2"><HelpCircle className="w-3.5 h-3.5 md:w-4 md:h-4" /> {t("learn.quizQuestion")} {quizIdx + 1}/{questions.length}</span>
          <span>{t("learn.quizScore")}: {quizScore}</span>
        </div>
        <Progress value={((quizIdx + (quizSelected !== null ? 1 : 0)) / questions.length) * 100} className="h-1.5 md:h-2 mb-4 md:mb-6" />
        <AnimatePresence mode="wait">
          <motion.div key={quizIdx} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
            className="islamic-card border-2 border-border rounded-xl md:rounded-2xl p-4 md:p-6">
            <h3 className="font-display text-base md:text-lg font-bold text-foreground mb-4 md:mb-6">{q.question}</h3>
            <div className="space-y-2 md:space-y-3">
              {q.options.map((opt, i) => {
                const isCorrect = i === q.correct;
                const isSelected = i === quizSelected;
                let cls = "border-border";
                if (quizSelected !== null) {
                  if (isCorrect) cls = "border-primary bg-primary/10";
                  else if (isSelected) cls = "border-destructive bg-destructive/10";
                }
                return (
                  <motion.button key={i} whileHover={quizSelected === null ? { scale: 1.02 } : {}} whileTap={quizSelected === null ? { scale: 0.98 } : {}}
                    onClick={() => handleQuizAnswer(i, questions)} disabled={quizSelected !== null}
                    className={`w-full text-start p-3 md:p-4 rounded-lg md:rounded-xl border-2 transition-colors flex items-center gap-2 md:gap-3 ${cls} ${quizSelected === null ? "hover:border-accent cursor-pointer" : "cursor-default"}`}>
                    <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-muted flex items-center justify-center text-xs md:text-sm font-bold text-muted-foreground shrink-0">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="font-medium text-foreground flex-1 text-sm md:text-base">{opt}</span>
                    {quizSelected !== null && isCorrect && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-primary" /></motion.div>
                    )}
                    {quizSelected !== null && isSelected && !isCorrect && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><XCircle className="w-4 h-4 md:w-5 md:h-5 text-destructive" /></motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  };

  // ─── Lesson Viewer ───
  if (activeModule) {
    const lessons = getLessons(activeModule);
    const lesson = lessons[currentLesson];
    const cat = categories.find(c => c.key === activeModule)!;
    const completedCount = lessons.filter((_, i) => completedLessons.has(`${activeModule}-${i}`)).length;
    const isModuleComplete = completedModules.has(activeModule);
    const progressPct = isModuleComplete ? 100 : (completedCount / lessons.length) * 100;
    const isLastLesson = currentLesson + 1 >= lessons.length;

    return (
      <Layout>
        <section className="py-6 md:py-10 islamic-pattern min-h-screen">
          <div className="container mx-auto px-3 md:px-4 max-w-3xl">
            {/* Header */}
            <div className="mb-6 md:mb-8">
              <Button variant="ghost" size="sm" onClick={closeModule} className="gap-2 text-muted-foreground mb-3 md:mb-4">
                {isArabic ? <ArrowRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                {t("learn.backToModules")}
              </Button>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg bg-gradient-to-br ${cat.color} flex items-center justify-center text-primary-foreground shrink-0`}>
                  {cat.icon}
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg md:text-2xl font-bold text-foreground truncate">{cat.title}</h2>
                  <p className="text-xs md:text-sm text-muted-foreground">
                    {showQuiz ? t("learn.takeQuiz") : <>{t("learn.lessons")} {currentLesson + 1} {t("learn.lessonOf")} {lessons.length}</>}
                    {isModuleComplete && <span className="text-primary ms-2">✓ {t("learn.completed")}</span>}
                  </p>
                </div>
              </div>
              <Progress value={progressPct} className="h-2" />
            </div>

            {showQuiz ? (
              renderQuiz(cat)
            ) : (
              <>
                {/* Lesson Selector */}
                <div className="flex gap-1.5 md:gap-2 mb-4 md:mb-6 overflow-x-auto pb-2 scrollbar-hide -mx-3 px-3 md:mx-0 md:px-0">
                  {lessons.map((l, i) => {
                    const done = completedLessons.has(`${activeModule}-${i}`);
                    const active = i === currentLesson;
                    return (
                      <button key={i} onClick={() => setCurrentLesson(i)}
                        className={`shrink-0 px-2.5 md:px-3 py-1 md:py-1.5 rounded-full text-[11px] md:text-xs font-semibold border transition-all flex items-center gap-1 md:gap-1.5 ${
                          active ? "border-accent bg-accent/10 text-accent" : done ? "border-primary/30 bg-primary/5 text-primary" : "border-border text-muted-foreground hover:border-accent/50"
                        }`}>
                        {done && <CheckCircle className="w-3 h-3" />}
                        {i + 1}. {l.title.length > 14 ? l.title.slice(0, 14) + "…" : l.title}
                      </button>
                    );
                  })}
                </div>

                {/* Lesson Content */}
                <AnimatePresence mode="wait">
                  <motion.div key={currentLesson} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
                    <div className="islamic-card border-2 border-border rounded-xl md:rounded-2xl overflow-hidden">
                      <div className={`h-1.5 bg-gradient-to-r ${cat.color}`} />
                      <div className="p-4 md:p-6 lg:p-8">
                        <div className="flex items-start justify-between gap-2 md:gap-3 mb-3 md:mb-4">
                          <h3 className="font-display text-lg md:text-2xl font-bold text-foreground">{lesson.title}</h3>
                          <button onClick={() => toggleBookmark(activeModule, currentLesson)}
                            className={`shrink-0 w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center transition-colors ${isBookmarked(activeModule, currentLesson) ? "bg-accent/20 text-accent" : "bg-muted text-muted-foreground hover:text-accent hover:bg-accent/10"}`}
                            aria-label={isBookmarked(activeModule, currentLesson) ? t("learn.bookmarked") : t("learn.bookmark")}>
                            {isBookmarked(activeModule, currentLesson) ? <BookmarkCheck className="w-4 h-4 md:w-5 md:h-5" /> : <Bookmark className="w-4 h-4 md:w-5 md:h-5" />}
                          </button>
                        </div>
                        <div className="bg-secondary rounded-lg md:rounded-xl p-3 md:p-4 mb-4 md:mb-6 text-center">
                          <p className="font-arabic text-base md:text-xl text-accent leading-loose" dir="rtl" lang="ar">{lesson.arabic}</p>
                        </div>
                        <p className="text-foreground/90 leading-relaxed text-sm md:text-base mb-4 md:mb-6">{lesson.content}</p>
                        <div className="mb-4 md:mb-6">
                          <h4 className="font-display text-xs md:text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2 md:mb-3 flex items-center gap-2">
                            <Star className="w-3.5 h-3.5 md:w-4 md:h-4 text-accent" /> {t("learn.keyPoints")}
                          </h4>
                          <ul className="space-y-1.5 md:space-y-2">
                            {lesson.keyPoints.map((point, i) => (
                              <motion.li key={i} initial={{ opacity: 0, x: isArabic ? 10 : -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                                className="flex items-start gap-2 text-xs md:text-sm text-foreground/80">
                                <CheckCircle className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary shrink-0 mt-0.5" />
                                <span>{point}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                        <div className="bg-muted rounded-lg p-2.5 md:p-3 text-xs md:text-sm text-muted-foreground italic border-s-4 border-accent/40">
                          📖 {lesson.reference}
                        </div>
                      </div>
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center justify-between mt-4 md:mt-6 gap-2">
                      <Button variant="outline" size="sm" onClick={handlePrev} disabled={currentLesson === 0} className="gap-1.5 md:gap-2 text-xs md:text-sm">
                        {isArabic ? <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4" /> : <ArrowLeft className="w-3.5 h-3.5 md:w-4 md:h-4" />}
                        <span className="hidden sm:inline">{t("learn.prevLesson")}</span>
                        <span className="sm:hidden">{t("learn.prevLesson").slice(0, 4)}</span>
                      </Button>
                      {isLastLesson ? (
                        <Button size="sm" onClick={startQuiz} className="gap-1.5 md:gap-2 text-xs md:text-sm">
                          <HelpCircle className="w-3.5 h-3.5 md:w-4 md:h-4" /> {t("learn.takeQuiz")}
                        </Button>
                      ) : (
                        <Button size="sm" onClick={() => handleNext(lessons)} className="gap-1.5 md:gap-2 text-xs md:text-sm">
                          {t("learn.nextLesson")}
                          {isArabic ? <ArrowLeft className="w-3.5 h-3.5 md:w-4 md:h-4" /> : <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4" />}
                        </Button>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </>
            )}
          </div>
        </section>
      </Layout>
    );
  }

  // ─── Module Grid ───
  return (
    <Layout>
      <section className="py-10 md:py-16 islamic-pattern">
        <div className="container mx-auto px-3 md:px-4">
          <IslamicHeader
            title={showBookmarks ? t("learn.bookmarks") : t("learn.title")}
            subtitle={showBookmarks ? undefined : t("learn.subtitle")}
            arabicText={showBookmarks ? undefined : "اطْلُبُوا الْعِلْمَ مِنَ الْمَهْدِ إِلَى اللَّحْدِ"}
            className="mb-10"
          />

          {/* Bookmarks Toggle */}
          <div className="flex justify-center gap-3 mb-10">
            <Button variant={showBookmarks ? "outline" : "default"} size="sm" onClick={() => setShowBookmarks(false)}>
              {t("learn.title")}
            </Button>
            <Button variant={showBookmarks ? "default" : "outline"} size="sm" onClick={() => setShowBookmarks(true)} className="gap-2">
              <Bookmark className="w-4 h-4" /> {t("learn.bookmarks")}
              {bookmarks.length > 0 && <span className="bg-accent/20 text-accent text-xs font-bold px-1.5 py-0.5 rounded-full">{bookmarks.length}</span>}
            </Button>
          </div>

          {showBookmarks ? (
            bookmarks.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
                <Bookmark className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground max-w-sm mx-auto">{t("learn.noBookmarks")}</p>
              </motion.div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
                {bookmarks.sort((a, b) => b.timestamp - a.timestamp).map((bm, i) => {
                  const cat = categories.find(c => c.key === bm.moduleKey);
                  if (!cat) return null;
                  const lessons = getLessons(cat.key);
                  const lesson = lessons[bm.lessonIdx];
                  if (!lesson) return null;
                  return (
                    <motion.div key={`${bm.moduleKey}-${bm.lessonIdx}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      className="islamic-card border border-border rounded-xl p-4 cursor-pointer hover-lift hover:border-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
                        e.preventDefault();
                        openModule(cat.key); setCurrentLesson(bm.lessonIdx); setShowBookmarks(false);
                      }}
                      onClick={() => { openModule(cat.key); setCurrentLesson(bm.lessonIdx); setShowBookmarks(false); }}>
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${cat.color} flex items-center justify-center text-primary-foreground shrink-0 text-sm`}>
                          {cat.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-muted-foreground mb-1">{cat.title}</p>
                          <h4 className="font-display text-sm font-bold text-foreground truncate">{lesson.title}</h4>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); toggleBookmark(bm.moduleKey, bm.lessonIdx); }}
                          className="shrink-0 text-accent hover:text-destructive transition-colors" aria-label="Remove bookmark">
                          <BookmarkCheck className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )
          ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, i) => {
              const lessons = getLessons(cat.key);
              const completedCount = lessons.filter((_, li) => completedLessons.has(`${cat.key}-${li}`)).length;
              const isModDone = completedModules.has(cat.key);

              return (
                <motion.div key={cat.key} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                  <button type="button" className={`group islamic-card overflow-hidden hover-lift h-full w-full flex flex-col text-start cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${isModDone ? "ring-2 ring-primary/30" : ""}`} onClick={() => openModule(cat.key)}>
                    <div className={`h-1.5 bg-gradient-to-r ${cat.color}`} />
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors">
                          {cat.icon}
                        </div>
                        {isModDone && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                            <CheckCircle className="w-3 h-3" /> {t("learn.completed")}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-xl font-bold text-foreground mb-2">{cat.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-1">{cat.description}</p>
                      {(completedCount > 0 || isModDone) && (
                        <Progress value={isModDone ? 100 : (completedCount / lessons.length) * 100} className="h-1.5 mb-3" />
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                          {lessons.length} {t("learn.lessons")}
                          {completedCount > 0 && ` · ${completedCount} ✓`}
                        </span>
                        <span className="inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:gap-2 transition-all">
                          {t("learn.start")} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                        </span>
                      </div>
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default LearnPage;
