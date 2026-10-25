import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { fetchWordByWord, QuranWord } from "@/lib/quranApi";

interface WordByWordViewProps {
  chapterNumber: number;
  verseNumber: number;
}

const WordByWordView = ({ chapterNumber, verseNumber }: WordByWordViewProps) => {
  const [words, setWords] = useState<QuranWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    fetchWordByWord(chapterNumber, verseNumber)
      .then(setWords)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [chapterNumber, verseNumber]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4 gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-primary" />
        <span className="text-xs text-muted-foreground">Loading word-by-word...</span>
      </div>
    );
  }

  if (error || words.length === 0) {
    return (
      <p className="text-xs text-muted-foreground text-center py-3">
        Word-by-word data unavailable for this verse.
      </p>
    );
  }

  const actualWords = words.filter(w => w.char_type_name === "word");

  return (
    <div className="flex flex-wrap gap-2 justify-center py-3" dir="rtl">
      {actualWords.map((word, i) => (
        <motion.div
          key={word.id || i}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.03 }}
          className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg bg-muted/50 border border-border hover:border-primary/30 hover:bg-primary/5 transition-all min-w-[70px]"
        >
          <span className="font-display text-lg text-foreground leading-tight" lang="ar">
            {word.text_uthmani}
          </span>
          {word.transliteration?.text && (
            <span className="text-[10px] text-accent font-medium italic" dir="ltr">
              {word.transliteration.text}
            </span>
          )}
          {word.translation?.text && (
            <span className="text-[10px] text-muted-foreground font-medium" dir="ltr">
              {word.translation.text}
            </span>
          )}
        </motion.div>
      ))}
    </div>
  );
};

export default WordByWordView;
