import { useState, useCallback, useEffect } from "react";

export interface ReadingProgress {
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  ayahNumber: number;
  timestamp: number;
}

const STORAGE_KEY = "sirat-reading-progress";

function load(): ReadingProgress | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function useReadingProgress() {
  const [progress, setProgress] = useState<ReadingProgress | null>(load);

  useEffect(() => {
    if (progress) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    }
  }, [progress]);

  const saveProgress = useCallback(
    (data: Omit<ReadingProgress, "timestamp">) => {
      setProgress({ ...data, timestamp: Date.now() });
    },
    []
  );

  const clearProgress = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setProgress(null);
  }, []);

  return { progress, saveProgress, clearProgress };
}
