import { useState, useCallback, useEffect } from "react";

export interface Bookmark {
  moduleKey: string;
  lessonIdx: number;
  timestamp: number;
}

const STORAGE_KEY = "sirat-bookmarks";

function loadBookmarks(): Bookmark[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveBookmarks(bookmarks: Bookmark[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(loadBookmarks);

  useEffect(() => {
    saveBookmarks(bookmarks);
  }, [bookmarks]);

  const isBookmarked = useCallback(
    (moduleKey: string, lessonIdx: number) =>
      bookmarks.some(b => b.moduleKey === moduleKey && b.lessonIdx === lessonIdx),
    [bookmarks]
  );

  const toggleBookmark = useCallback((moduleKey: string, lessonIdx: number) => {
    setBookmarks(prev => {
      const exists = prev.some(b => b.moduleKey === moduleKey && b.lessonIdx === lessonIdx);
      if (exists) return prev.filter(b => !(b.moduleKey === moduleKey && b.lessonIdx === lessonIdx));
      return [...prev, { moduleKey, lessonIdx, timestamp: Date.now() }];
    });
  }, []);

  const clearAll = useCallback(() => setBookmarks([]), []);

  return { bookmarks, isBookmarked, toggleBookmark, clearAll };
}
