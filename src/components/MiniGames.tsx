import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gamepad2, RotateCcw, Trophy, Star, Shuffle, CheckCircle, XCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

// ─── Match the Pillars Game ───
interface MatchItem { id: string; text: string; match: string }

const MatchPillarsGame = () => {
  const { t } = useTranslation();
  const pairs = t("kids.games.matchPillars.pairs", { returnObjects: true }) as { pillar: string; description: string }[];

  const [pillars] = useState(() => pairs.map((p, i) => ({ id: `p${i}`, text: p.pillar, match: `d${i}` })));
  const [descriptions, setDescriptions] = useState<MatchItem[]>(() => {
    const descs = pairs.map((p, i) => ({ id: `d${i}`, text: p.description, match: `p${i}` }));
    return descs.sort(() => Math.random() - 0.5);
  });

  const [selectedPillar, setSelectedPillar] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState<string | null>(null);
  const isComplete = matched.size === pillars.length * 2;

  const handlePillarClick = (id: string) => {
    if (matched.has(id)) return;
    setSelectedPillar(id);
    setWrong(null);
  };

  const handleDescClick = (id: string) => {
    if (!selectedPillar || matched.has(id)) return;
    const pillar = pillars.find(p => p.id === selectedPillar);
    if (pillar && pillar.match === id) {
      setMatched(prev => new Set([...prev, selectedPillar, id]));
      setSelectedPillar(null);
    } else {
      setWrong(id);
      setTimeout(() => { setWrong(null); setSelectedPillar(null); }, 600);
    }
  };

  const reset = () => {
    setMatched(new Set());
    setSelectedPillar(null);
    setWrong(null);
    setDescriptions(prev => [...prev].sort(() => Math.random() - 0.5));
  };

  if (isComplete) {
    return (
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-8">
        <Trophy className="w-12 h-12 text-accent mx-auto mb-3" />
        <h4 className="font-display text-xl font-bold text-foreground mb-2">{t("kids.games.excellent")}</h4>
        <p className="text-muted-foreground mb-4">{t("kids.games.matchPillars.complete")}</p>
        <Button onClick={reset} size="sm" className="gap-2"><RotateCcw className="w-4 h-4" /> {t("kids.games.playAgain")}</Button>
      </motion.div>
    );
  }

  return (
    <div>
      <p className="text-sm text-muted-foreground mb-4">{t("kids.games.matchPillars.instruction")}</p>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          {pillars.map(p => (
            <motion.button key={p.id} whileTap={{ scale: 0.95 }} onClick={() => handlePillarClick(p.id)}
              className={`w-full p-3 rounded-xl border-2 text-sm font-semibold transition-all ${matched.has(p.id) ? "border-primary/30 bg-primary/10 text-primary opacity-60" : selectedPillar === p.id ? "border-accent bg-accent/10 text-accent" : "border-border text-foreground hover:border-accent/50"}`}>
              {p.text}
            </motion.button>
          ))}
        </div>
        <div className="space-y-2">
          {descriptions.map(d => (
            <motion.button key={d.id} whileTap={{ scale: 0.95 }} onClick={() => handleDescClick(d.id)}
              className={`w-full p-3 rounded-xl border-2 text-sm transition-all text-start ${matched.has(d.id) ? "border-primary/30 bg-primary/10 text-primary opacity-60" : wrong === d.id ? "border-destructive bg-destructive/10" : "border-border text-muted-foreground hover:border-accent/50"}`}>
              {d.text}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Word Scramble Game ───
const WordScrambleGame = () => {
  const { t } = useTranslation();
  const words = t("kids.games.wordScramble.words", { returnObjects: true }) as { word: string; hint: string }[];

  const [currentIdx, setCurrentIdx] = useState(0);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  const scrambled = useMemo(() => {
    return words.map(w => {
      const arr = w.word.split("");
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr.join("") === w.word ? arr.reverse().join("") : arr.join("");
    });
  }, [words]);

  const current = words[currentIdx];
  const isCorrect = input.trim().toLowerCase() === current?.word.toLowerCase();

  const handleSubmit = () => {
    if (isCorrect) {
      setScore(s => s + 1);
      setRevealed(true);
    } else {
      setRevealed(true);
    }
  };

  const next = () => {
    if (currentIdx + 1 >= words.length) {
      setFinished(true);
    } else {
      setCurrentIdx(i => i + 1);
      setInput("");
      setRevealed(false);
    }
  };

  const reset = () => {
    setCurrentIdx(0);
    setInput("");
    setScore(0);
    setRevealed(false);
    setFinished(false);
  };

  if (finished) {
    const pct = Math.round((score / words.length) * 100);
    return (
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-8">
        <Trophy className="w-12 h-12 text-accent mx-auto mb-3" />
        <h4 className="font-display text-xl font-bold text-foreground mb-1">{pct >= 70 ? t("kids.games.excellent") : t("kids.games.goodTry")}</h4>
        <p className="text-muted-foreground mb-4">{score}/{words.length} {t("kids.games.correct")}</p>
        <Button onClick={reset} size="sm" className="gap-2"><RotateCcw className="w-4 h-4" /> {t("kids.games.playAgain")}</Button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <p className="text-sm text-muted-foreground mb-4">{t("kids.games.wordScramble.instruction")}</p>
      <div className="text-center mb-2 text-xs text-muted-foreground">{currentIdx + 1}/{words.length}</div>
      <AnimatePresence mode="wait">
        <motion.div key={currentIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          className="islamic-card border border-border rounded-xl p-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Shuffle className="w-4 h-4 text-accent" />
            <span className="font-display text-2xl font-bold tracking-widest text-foreground">{scrambled[currentIdx]}</span>
          </div>
          <p className="text-sm text-muted-foreground mb-4">💡 {current.hint}</p>

          {!revealed ? (
            <div className="flex gap-2">
              <input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && input.trim() && handleSubmit()}
                placeholder={t("kids.games.wordScramble.placeholder")}
                className="flex-1 px-4 py-2 rounded-lg border border-border bg-background text-foreground text-center font-semibold focus:outline-none focus:border-accent" />
              <Button onClick={handleSubmit} disabled={!input.trim()} size="sm">
                <CheckCircle className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div>
              <div className={`flex items-center justify-center gap-2 text-lg font-bold mb-3 ${isCorrect ? "text-primary" : "text-destructive"}`}>
                {isCorrect ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                {isCorrect ? t("kids.games.correctAnswer") : `${t("kids.games.answer")}: ${current.word}`}
              </div>
              <Button onClick={next} size="sm" className="gap-2">
                {currentIdx + 1 >= words.length ? t("kids.games.seeResults") : t("kids.games.next")} <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

// ─── Surah Order Game ───
const SurahOrderGame = () => {
  const { t } = useTranslation();
  const questions = t("kids.games.surahOrder.questions", { returnObjects: true }) as { question: string; options: string[]; correct: number }[];

  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const current = questions[currentIdx];

  const handleAnswer = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === current.correct) setScore(s => s + 1);
    setTimeout(() => {
      if (currentIdx + 1 >= questions.length) {
        setFinished(true);
      } else {
        setCurrentIdx(i => i + 1);
        setSelected(null);
      }
    }, 1000);
  };

  const reset = () => {
    setCurrentIdx(0);
    setScore(0);
    setSelected(null);
    setFinished(false);
  };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-8">
        <Trophy className="w-12 h-12 text-accent mx-auto mb-3" />
        <h4 className="font-display text-xl font-bold text-foreground mb-1">{pct >= 70 ? t("kids.games.excellent") : t("kids.games.goodTry")}</h4>
        <p className="text-muted-foreground mb-4">{score}/{questions.length} {t("kids.games.correct")}</p>
        <Button onClick={reset} size="sm" className="gap-2"><RotateCcw className="w-4 h-4" /> {t("kids.games.playAgain")}</Button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-2 text-xs text-muted-foreground">{currentIdx + 1}/{questions.length}</div>
      <AnimatePresence mode="wait">
        <motion.div key={currentIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          className="islamic-card border border-border rounded-xl p-6">
          <h4 className="font-display text-lg font-bold text-foreground mb-4 text-center">{current.question}</h4>
          <div className="grid grid-cols-2 gap-3">
            {current.options.map((opt, i) => (
              <motion.button key={i} whileTap={{ scale: 0.95 }} onClick={() => handleAnswer(i)}
                className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                  selected === null ? "border-border text-foreground hover:border-accent/50" :
                  i === current.correct ? "border-primary bg-primary/10 text-primary" :
                  i === selected ? "border-destructive bg-destructive/10 text-destructive" : "border-border text-muted-foreground opacity-50"
                }`}>
                {opt}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

// ─── Main MiniGames Component ───
type GameType = "match" | "scramble" | "surah";

const MiniGames = () => {
  const { t } = useTranslation();
  const [activeGame, setActiveGame] = useState<GameType | null>(null);

  const games: { key: GameType; title: string; desc: string; icon: React.ReactNode }[] = [
    { key: "match", title: t("kids.games.matchPillars.title"), desc: t("kids.games.matchPillars.desc"), icon: <Gamepad2 className="w-6 h-6" /> },
    { key: "scramble", title: t("kids.games.wordScramble.title"), desc: t("kids.games.wordScramble.desc"), icon: <Shuffle className="w-6 h-6" /> },
    { key: "surah", title: t("kids.games.surahOrder.title"), desc: t("kids.games.surahOrder.desc"), icon: <Star className="w-6 h-6" /> },
  ];

  if (activeGame) {
    return (
      <div className="mt-4">
        <Button variant="ghost" size="sm" onClick={() => setActiveGame(null)} className="mb-4 text-muted-foreground">
          ← {t("kids.games.backToGames")}
        </Button>
        {activeGame === "match" && <MatchPillarsGame />}
        {activeGame === "scramble" && <WordScrambleGame />}
        {activeGame === "surah" && <SurahOrderGame />}
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-3 gap-4 mt-4">
      {games.map((g, i) => (
        <motion.button key={g.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
          onClick={() => setActiveGame(g.key)}
          className="islamic-card border border-border rounded-xl p-5 text-start hover-lift hover:border-accent transition-colors">
          <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center text-accent mb-3">{g.icon}</div>
          <h4 className="font-display text-base font-bold text-foreground mb-1">{g.title}</h4>
          <p className="text-xs text-muted-foreground">{g.desc}</p>
        </motion.button>
      ))}
    </div>
  );
};

export default MiniGames;
