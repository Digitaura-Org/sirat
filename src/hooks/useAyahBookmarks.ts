import { useState, useCallback, useEffect } from "react";

export interface AyahBookmark {
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  ayahNumberInSurah: number;
  ayahText: string;
  translationText?: string;
  timestamp: number;
}

const STORAGE_KEY = "sirat-ayah-bookmarks";

function load(): AyahBookmark[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useAyahBookmarks() {
  const [bookmarks, setBookmarks] = useState<AyahBookmark[]>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  }, [bookmarks]);

  const isBookmarked = useCallback(
    (surahNumber: number, ayahNumberInSurah: number) =>
      bookmarks.some(b => b.surahNumber === surahNumber && b.ayahNumberInSurah === ayahNumberInSurah),
    [bookmarks]
  );

  const toggleBookmark = useCallback((bookmark: Omit<AyahBookmark, "timestamp">) => {
    setBookmarks(prev => {
      const exists = prev.some(
        b => b.surahNumber === bookmark.surahNumber && b.ayahNumberInSurah === bookmark.ayahNumberInSurah
      );
      if (exists) {
        return prev.filter(
          b => !(b.surahNumber === bookmark.surahNumber && b.ayahNumberInSurah === bookmark.ayahNumberInSurah)
        );
      }
      return [...prev, { ...bookmark, timestamp: Date.now() }];
    });
  }, []);

  const clearAll = useCallback(() => setBookmarks([]), []);

  return { bookmarks, isBookmarked, toggleBookmark, clearAll };
}
