import { motion, AnimatePresence } from "framer-motion";
import { Play, Volume2, Bookmark, BookmarkCheck, Share2, Copy, Check, Languages, Link2 } from "lucide-react";
import { useState } from "react";
import { Ayah, TranslationAyah } from "@/lib/quranApi";
import { toast } from "sonner";
import WordByWordView from "./WordByWordView";
import ShareAyahDialog from "./ShareAyahDialog";
import type { AyahShareOptions } from "@/lib/ayahShareImage";

interface AyahCardProps {
  ayah: Ayah;
  translation?: TranslationAyah;
  index: number;
  isActive: boolean;
  isBookmarked?: boolean;
  surahName?: string;
  chapterNumber?: number;
  onPlay: () => void;
  onToggleBookmark?: () => void;
}

const AyahCard = ({ ayah, translation, index, isActive, isBookmarked, surahName, chapterNumber, onPlay, onToggleBookmark }: AyahCardProps) => {
  const [copied, setCopied] = useState(false);
  const [showWbw, setShowWbw] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const shareOptions: AyahShareOptions = {
    arabic: ayah.text,
    translation: translation?.text,
    surahName,
    ayahNumber: ayah.numberInSurah,
  };

  const ayahUrl = chapterNumber ? `${window.location.origin}/quran/${chapterNumber}/${ayah.numberInSurah}` : "";

  const getShareText = () => {
    let text = ayah.text;
    if (translation) text += `\n\n${translation.text}`;
    if (surahName) text += `\n\n— ${surahName}, Ayah ${ayah.numberInSurah}`;
    if (ayahUrl) text += `\n${ayahUrl}`;
    return text;
  };

  const [linkCopied, setLinkCopied] = useState(false);
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(ayahUrl);
      setLinkCopied(true);
      toast.success("Link copied");
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getShareText());
      setCopied(true);
      toast.success("Verse copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.5) }}
      className={`group rounded-xl border p-5 transition-all duration-300 ${
        isActive
          ? "bg-primary/5 border-primary/30 shadow-md"
          : "bg-card border-border hover:border-primary/20"
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
            {ayah.numberInSurah}
          </span>
          {isActive && (
            <Volume2 className="w-4 h-4 text-primary animate-pulse" />
          )}
        </div>
        <div className="flex items-center gap-1">
          {onToggleBookmark && (
            <button
              onClick={onToggleBookmark}
              className={`p-2 rounded-lg hover:text-primary hover:bg-primary/10 transition-all ${
                isBookmarked
                  ? "text-primary bg-primary/10"
                  : "hover:text-primary hover:bg-primary/10"
              }`}
              title={isBookmarked ? "Remove bookmark" : "Bookmark this ayah"}
              aria-label={isBookmarked ? "Remove bookmark" : "Bookmark this ayah"}
              aria-pressed={!!isBookmarked}
            >
              {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            </button>
          )}
          <button
            onClick={() => setShareOpen(true)}
            className="p-2 rounded-lg hover:text-primary hover:bg-primary/10 transition-all"
            title="Share on social media"
            aria-label="Share this ayah"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleCopy}
            className="p-2 rounded-lg hover:text-primary hover:bg-primary/10 transition-all"
            title="Copy this ayah"
            aria-label="Copy this ayah"
          >
            {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
          </button>
          {ayahUrl && (
            <button
              onClick={handleCopyLink}
              className="p-2 rounded-lg hover:text-primary hover:bg-primary/10 transition-all"
              title="Copy link to this ayah"
              aria-label="Copy link to this ayah"
            >
              {linkCopied ? <Check className="w-4 h-4 text-primary" /> : <Link2 className="w-4 h-4" />}
            </button>
          )}
          {chapterNumber && (
            <button
              onClick={() => setShowWbw(!showWbw)}
              className={`p-2 rounded-lg hover:text-primary hover:bg-primary/10 transition-all ${
                showWbw ? "text-primary bg-primary/10" : ""
              }`}
              title="Word by word"
              aria-label="Word by word"
              aria-pressed={showWbw}
            >
              <Languages className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onPlay}
            className="p-2 rounded-lg hover:text-primary hover:bg-primary/10 transition-all"
            title="Play this ayah"
            aria-label="Play this ayah"
          >
            <Play className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Arabic text */}
      <p
        className="font-display text-2xl md:text-3xl leading-loose text-foreground text-right mb-4"
        dir="rtl"
        lang="ar"
      >
        {ayah.text}
      </p>

      {/* Word by Word */}
      <AnimatePresence>
        {showWbw && chapterNumber && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-border pt-3 overflow-hidden"
          >
            <WordByWordView chapterNumber={chapterNumber} verseNumber={ayah.numberInSurah} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Translation */}
      {translation && (
        <p className="text-sm text-muted-foreground leading-relaxed border-t border-border pt-3">
          {translation.text}
        </p>
      )}

      <ShareAyahDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        options={shareOpen ? shareOptions : null}
      />
    </motion.div>
  );
};

export default AyahCard;
