import { Play, Pause, Square, Volume2 } from "lucide-react";
import { useTranslation } from "react-i18next";

interface AudioControlsProps {
  isPlaying: boolean;
  progress: number;
  currentAyah: number | null;
  totalAyahs: number;
  reciterName?: string;
  onTogglePlay: () => void;
  onStop: () => void;
  compact?: boolean;
}

const AudioControls = ({
  isPlaying,
  progress,
  currentAyah,
  totalAyahs,
  reciterName,
  onTogglePlay,
  onStop,
  compact = false,
}: AudioControlsProps) => {
  const { t } = useTranslation();

  return (
    <div
      className={`flex items-center gap-3 rounded-xl bg-card/95 border border-border backdrop-blur-md ${
        compact ? "px-3 py-2" : "px-4 py-3"
      }`}
    >
      <Volume2 className="w-4 h-4 text-accent shrink-0" />

      <button
        type="button"
        onClick={onTogglePlay}
        className="w-9 h-9 rounded-full gradient-hero flex items-center justify-center text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ms-0.5" />}
      </button>

      <button
        type="button"
        onClick={onStop}
        className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shrink-0"
        aria-label="Stop"
      >
        <Square className="w-3.5 h-3.5" />
      </button>

      <div className="flex-1 min-w-0">
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full gradient-hero transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-[11px] text-muted-foreground mt-1 truncate">
          {currentAyah !== null
            ? t("quranPage.ayahOf", { current: currentAyah + 1, total: totalAyahs })
            : `${totalAyahs} ${t("quranPage.ayahs")}${reciterName ? ` • ${reciterName}` : ""}`}
        </p>
      </div>
    </div>
  );
};

export default AudioControls;
