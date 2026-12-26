import { useState, useRef, useCallback, useEffect } from "react";
import { Ayah } from "@/lib/quranApi";
import { announcePlayback, onOtherPlayback } from "@/lib/mediaBus";
import { resolveAudioSrc } from "@/lib/offlineQuran";

export function useAudioPlayer(ayahs: Ayah[]) {
  const [currentAyah, setCurrentAyah] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string | null>(null);
  const intervalRef = useRef<number | null>(null);

  const clearInterval_ = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const releaseAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audioRef.current = null;
    loadedSrcRef.current = null;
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

      releaseAudio();
      clearInterval_();

      const audio = new Audio();
      audioRef.current = audio;
      loadedSrcRef.current = ayah.audio;
      setCurrentAyah(ayahIndex);
      setIsPlaying(true);
      setProgress(0);

      intervalRef.current = window.setInterval(updateProgress, 100);

      announcePlayback("quran");
      // Downloaded ayahs play from the offline cache; others stream.
      resolveAudioSrc(ayah.audio).then((src) => {
        if (audioRef.current !== audio) return;
        audio.src = src;
        audio.play().catch(() => {
          // Playback was interrupted, usually because the reciter changed.
        });
      });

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
    const index = currentAyah ?? 0;
    const wanted = ayahs[index]?.audio;
    if (!audioRef.current || !wanted || loadedSrcRef.current !== wanted) {
      if (wanted) playAyah(index);
      return;
    }
    if (isPlaying) {
      audioRef.current.pause();
      clearInterval_();
      setIsPlaying(false);
    } else {
      announcePlayback("quran");
      audioRef.current.play();
      intervalRef.current = window.setInterval(updateProgress, 100);
      setIsPlaying(true);
    }
  }, [isPlaying, currentAyah, ayahs, playAyah, updateProgress]);

  const stop = useCallback(() => {
    releaseAudio();
    clearInterval_();
    setIsPlaying(false);
    setCurrentAyah(null);
    setProgress(0);
  }, []);

  // Pause recitation when another source (e.g. Quran radio) starts.
  useEffect(
    () =>
      onOtherPlayback("quran", () => {
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
          clearInterval_();
          setIsPlaying(false);
        }
      }),
    []
  );

  useEffect(() => {
    return () => {
      releaseAudio();
      clearInterval_();
    };
  }, []);

  return { currentAyah, isPlaying, progress, playAyah, togglePlay, stop };
}
