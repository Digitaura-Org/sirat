import { Play, Pause, Square, Volume2 } from "lucide-react";

interface AudioControlsProps {
  isPlaying: boolean;
  progress: number;
  currentAyah: number | null;
  totalAyahs: number;
  reciterName?: string;
  onTogglePlay: () => void;
  onStop: () => void;
}

const AudioControls = ({
  isPlaying,
  progress,
  currentAyah,
  totalAyahs,
  reciterName,
  onTogglePlay,
  onStop,
}: AudioControlsProps) => {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-card border border-border">
      <Volume2 className="w-5 h-5 text-accent shrink-0" />

      <button
        onClick={onTogglePlay}
        className="w-10 h-10 rounded-full gradient-hero flex items-center justify-center text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>

      <button
        onClick={onStop}
        className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shrink-0"
      >
        <Square className="w-4 h-4" />
      </button>

      <div className="flex-1 min-w-0">
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full gradient-hero transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {currentAyah !== null
            ? `Ayah ${currentAyah + 1} of ${totalAyahs}`
            : `${totalAyahs} ayahs${reciterName ? ` • ${reciterName}` : ""}`}
        </p>
      </div>
    </div>
  );
};

export default AudioControls;
