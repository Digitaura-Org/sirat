import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, Trophy, RotateCcw, Star, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface Question {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface QuizItem {
  title: string;
  questions: Question[];
}

const IslamicQuiz = () => {
  const { t } = useTranslation();
  const quizzes = useMemo(() => {
    const list = t("kids.quiz.list", { returnObjects: true });
    return Array.isArray(list) ? (list as QuizItem[]) : [];
  }, [t]);

  const [selectedQuiz, setSelectedQuiz] = useState<number | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);

  const quiz = selectedQuiz !== null ? quizzes[selectedQuiz] : null;
  const question = quiz?.questions[currentQ];

  const handleAnswer = useCallback(
    (idx: number) => {
      if (answered || !question) return;
      setSelected(idx);
      setAnswered(true);
      if (idx === question.correct) setScore((s) => s + 1);
    },
    [answered, question]
  );

  const handleNext = () => {
    if (!quiz) return;
    if (currentQ + 1 >= quiz.questions.length) {
      setFinished(true);
    } else {
      setCurrentQ((q) => q + 1);
      setSelected(null);
      setAnswered(false);
    }
  };

  const reset = () => {
    setSelectedQuiz(null);
    setCurrentQ(0);
    setSelected(null);
    setScore(0);
    setAnswered(false);
    setFinished(false);
  };

  if (selectedQuiz === null) {
    return (
      <div className="grid sm:grid-cols-3 gap-4">
        {quizzes.map((q, i) => (
          <motion.button
            key={q.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => setSelectedQuiz(i)}
            className="bg-card border-2 border-border rounded-2xl p-6 text-left hover:border-accent transition-colors hover-lift"
          >
            <Star className="w-8 h-8 text-accent mb-3" />
            <h3 className="font-display text-lg font-bold text-foreground">{q.title}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {q.questions.length} {t("kids.quiz.questionsLabel")}
            </p>
          </motion.button>
        ))}
      </div>
    );
  }

  if (finished && quiz) {
    const pct = Math.round((score / quiz.questions.length) * 100);
    const stars = pct >= 80 ? 3 : pct >= 50 ? 2 : 1;
    const resultTitle =
      pct >= 80 ? t("kids.quiz.amazing") : pct >= 50 ? t("kids.quiz.goodJob") : t("kids.quiz.keepLearning");

    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-card border-2 border-border rounded-2xl p-8 text-center max-w-md mx-auto"
      >
        <motion.div
          initial={{ rotate: -20, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: "spring", delay: 0.2 }}
        >
          <Trophy className="w-16 h-16 text-accent mx-auto mb-4" />
        </motion.div>
        <h3 className="font-display text-2xl font-bold text-foreground mb-2">{resultTitle}</h3>
        <p className="text-muted-foreground mb-4">
          {t("kids.quiz.youScored")}{" "}
          <span className="font-bold text-foreground">
            {score}/{quiz.questions.length}
          </span>
        </p>
        <div className="flex justify-center gap-1 mb-6">
          {[1, 2, 3].map((s) => (
            <motion.div
              key={s}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3 + s * 0.15 }}
            >
              <Star className={`w-8 h-8 ${s <= stars ? "text-accent fill-accent" : "text-muted"}`} />
            </motion.div>
          ))}
        </div>
        <Button onClick={reset} className="gap-2">
          <RotateCcw className="w-4 h-4" /> {t("kids.quiz.tryAnother")}
        </Button>
      </motion.div>
    );
  }

  if (!question || !quiz) return null;

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-2 text-sm text-muted-foreground">
        <span>{quiz.title}</span>
        <span>
          {currentQ + 1} / {quiz.questions.length}
        </span>
      </div>
      <Progress
        value={((currentQ + (answered ? 1 : 0)) / quiz.questions.length) * 100}
        className="h-2 mb-6"
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          className="bg-card border-2 border-border rounded-2xl p-6"
        >
          <h3 className="font-display text-xl font-bold text-foreground mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            {question.question}
          </h3>

          <div className="space-y-3">
            {question.options.map((opt, i) => {
              const isCorrect = i === question.correct;
              const isSelected = i === selected;
              let borderClass = "border-border";
              if (answered) {
                if (isCorrect) borderClass = "border-primary bg-primary/10";
                else if (isSelected) borderClass = "border-destructive bg-destructive/10";
              }

              return (
                <motion.button
                  key={i}
                  whileHover={!answered ? { scale: 1.02 } : {}}
                  whileTap={!answered ? { scale: 0.98 } : {}}
                  onClick={() => handleAnswer(i)}
                  disabled={answered}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-colors flex items-center gap-3 ${borderClass} ${
                    !answered ? "hover:border-accent cursor-pointer" : "cursor-default"
                  }`}
                >
                  <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground shrink-0">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="font-medium text-foreground flex-1">{opt}</span>
                  {answered && isCorrect && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <CheckCircle className="w-5 h-5 text-primary" />
                    </motion.div>
                  )}
                  {answered && isSelected && !isCorrect && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <XCircle className="w-5 h-5 text-destructive" />
                    </motion.div>
                  )}
                </motion.button>
              );
            })}
          </div>

          {answered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 rounded-lg bg-secondary text-sm text-muted-foreground"
            >
              {question.explanation}
            </motion.div>
          )}

          {answered && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex justify-end">
              <Button onClick={handleNext}>
                {currentQ + 1 >= quiz.questions.length
                  ? t("kids.quiz.seeResults")
                  : t("kids.quiz.nextQuestion")}
              </Button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-4 text-center text-sm text-muted-foreground">
        {t("kids.quiz.score")}: <span className="font-bold text-foreground">{score}</span>
      </div>
    </div>
  );
};

export default IslamicQuiz;
