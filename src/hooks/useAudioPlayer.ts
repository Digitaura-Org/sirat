import { useState, useRef, useCallback, useEffect } from "react";
import { Ayah } from "@/lib/quranApi";

export function useAudioPlayer(ayahs: Ayah[]) {
  const [currentAyah, setCurrentAyah] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<number | null>(null);

  const clearInterval_ = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const updateProgress = useCallback(() => {
    if (audioRef.current && audioRef.current.duration) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  }, []);

  const playAyah = useCallback(
    (ayahIndex: number) => {
      const ayah = ayahs[ayahIndex];
      if (!ayah?.audio) return;

      if (audioRef.current) {
        audioRef.current.pause();
        clearInterval_();
      }

      const audio = new Audio(ayah.audio);
      audioRef.current = audio;
      setCurrentAyah(ayahIndex);
      setIsPlaying(true);
      setProgress(0);

      intervalRef.current = window.setInterval(updateProgress, 100);

      audio.play();

      audio.onended = () => {
        clearInterval_();
        setProgress(100);
        // Auto-play next ayah
        if (ayahIndex + 1 < ayahs.length) {
          playAyah(ayahIndex + 1);
        } else {
          setIsPlaying(false);
          setCurrentAyah(null);
          setProgress(0);
        }
      };

      audio.onerror = () => {
        clearInterval_();
        setIsPlaying(false);
      };
    },
    [ayahs, updateProgress]
  );

  const togglePlay = useCallback(() => {
    if (!audioRef.current) {
      if (ayahs.length > 0) playAyah(0);
      return;
    }
    if (isPlaying) {
      audioRef.current.pause();
      clearInterval_();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      intervalRef.current = window.setInterval(updateProgress, 100);
      setIsPlaying(true);
    }
  }, [isPlaying, ayahs, playAyah, updateProgress]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    clearInterval_();
    setIsPlaying(false);
    setCurrentAyah(null);
    setProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
      clearInterval_();
    };
  }, []);

  return { currentAyah, isPlaying, progress, playAyah, togglePlay, stop };
}
