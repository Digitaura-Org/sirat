# Sirat — Project Documentation & Status

> **Sirat** (Path of Knowledge) — a bilingual (English/Arabic) Islamic web application built as a single-page React app. It combines Quran reading tools, learning resources, daily worship utilities, and community features.
>
> **Live preview:** https://id-preview--450589f4-9b72-402b-a7e1-85a855990260.lovable.app
> **Build status:** ✅ Passing (last build: OK)
> **Publish status:** Not yet published

---

## 1. Technology Stack

| Layer | Technology |
|---|---|
| Frontend framework | React 18 + TypeScript 5 (Vite 5) |
| Styling | Tailwind CSS v3 + shadcn/ui (Radix primitives) |
| Animations | Framer Motion |
| Routing | React Router DOM v6 (client-side, 20 routes) |
| State/data fetching | TanStack React Query |
| Internationalization | i18next + react-i18next (EN / AR with RTL support) |
| Maps | Leaflet (mosque finder, history map) |
| Forms | React Hook Form + Zod |
| Toasts | sonner + shadcn toaster |
| Testing | Vitest + Testing Library (jsdom) |
| Backend | **None** — all data comes from public APIs or browser localStorage |

### External APIs used
- **AlQuran Cloud API** (`api.alquran.cloud`) — surahs, ayahs, audio recitation, translations/tafsir, search
- **Quran.com API v4** (`api.quran.com`) — word-by-word verse data
- **Aladhan API** (via Prayer Times component) — prayer times
- **Nominatim / Overpass** (geolocation) — mosque finder

---

## 2. Project Structure

```
src/
├── App.tsx                 # All 20 routes defined here
├── main.tsx                # Entry point (imports i18n)
├── components/             # 20 reusable components
│   ├── Navbar.tsx          # Primary links + "More" dropdown + dark mode + lang toggle
│   ├── Layout.tsx          # RTL/layout wrapper, Navbar + Footer
│   ├── AyahCard.tsx        # Quran verse card (audio, share, word-by-word)
│   ├── QuranSearchView.tsx # EN + AR Quran search
│   ├── PrayerTimes.tsx     # Location-based prayer times widget
│   ├── QiblaCompass.tsx    # Qibla direction compass
│   ├── VerseOfTheDay.tsx   # Daily random ayah
│   ├── MiniGames.tsx       # Islamic quiz mini-games (Kids page)
│   ├── WordByWordView.tsx  # Word-by-word translation view
│   ├── SurahListView.tsx / JuzListView.tsx / SurahSelector.tsx
│   ├── AudioControls.tsx / ReciterSelector.tsx / TafsirSelector.tsx
│   ├── BooksViewer / IslamicHeader / IslamicQuiz / SectionCard / NavLink / Footer
│   └── ui/                 # shadcn/ui primitives
├── hooks/                  # 7 custom hooks
│   ├── useReadingProgress.ts   # Last-read surah/ayah (localStorage)
│   ├── useAyahBookmarks.ts     # Saved verses (localStorage)
│   ├── useBookmarks.ts         # Generic bookmarks
│   ├── useAudioPlayer.ts       # Recitation playback
│   ├── useArabicSpeech.ts      # Arabic text-to-speech
│   ├── use-toast.ts / use-mobile.tsx
├── lib/
│   ├── quranApi.ts         # All Quran API clients + reciter/tafsir lists
│   └── utils.ts
├── i18n/
│   ├── index.ts            # i18next init (language persisted in localStorage)
│   ├── en.json / ar.json   # ~738+ lines of translation keys each
└── pages/                  # 19 pages + NotFound (see §3)
```

---

## 3. Pages & Feature Inventory

### Quran & Learning

| Route | Page | What it does | Status |
|---|---|---|---|
| `/` | Index | Homepage: hero, verse of the day, prayer times, section cards | ✅ Complete |
| `/quran` | QuranPage | Full mushaf reader: surah/juz lists, audio recitation (8 reciters), translations, tafsir selector, word-by-word view, per-ayah share/bookmark, reading progress ("continue where you left off"), Arabic + English search | ✅ Complete |
| `/learn` | LearnPage | Structured learning modules | ✅ Complete |
| `/timeline` | TimelinePage | Islamic history timeline | ✅ Complete |
| `/scholars` | ScholarsPage | Great Islamic scholars biographies | ✅ Complete |
| `/kids` | KidsPage | Kid-friendly zone with interactive Islamic quiz mini-games | ✅ Complete |
| `/animations` | AnimationPage | Animated educational content | ✅ Complete |
| `/tajweed` | TajweedPage | Tajweed rules guide (Idgham, Ikhfa, Iqlab, etc.) | ✅ Complete |
| `/blog` | BlogPage | Islamic articles | ✅ Complete |
| `/books` | BooksPage | Islamic PDF library — view, save (bookmark), share books | ✅ Complete |

### Worship Tools

| Route | Page | What it does | Status |
|---|---|---|---|
| `/adhkar` | AdhkarPage | Daily morning/evening adhkar & situational duas with audio, transliteration, completion tracking | ✅ Complete |
| `/tasbih` | TasbihPage | Digital tasbih counter — customizable targets, history | ✅ Complete |
| `/hijri-calendar` | HijriCalendarPage | Hijri dates + Islamic events highlighting | ✅ Complete |
| `/ramadan` | RamadanPage | Ramadan tracker: fasting schedule, suhoor/iftar times, Quran goals | ✅ Complete |
| `/zakat` | ZakatPage | Zakat calculator (savings, gold, silver, investments) | ✅ Complete |
| `/mosques` | MosquePage | Mosque finder via geolocation + Leaflet map | ✅ Complete |

### Community & Engagement (newest)

| Route | Page | What it does | Status |
|---|---|---|---|
| `/forum` | ForumPage | Q&A discussion board — categories (fiqh, aqeedah, tafsir, hadith, seerah, general), ask/answer, search, sorting | ✅ Complete (client-side demo data) |
| `/daily-challenges` | DailyChallengePage | Gamified daily challenges — quiz/action/reflection types, streaks, points, badges | ✅ Complete (client-side demo data) |
| `/history-map` | HistoryMapPage | Interactive map of Islam's spread across 6 eras (Birth of Islam → Modern era) with Leaflet | ✅ Complete |

### Global Features

| Feature | Where | Status |
|---|---|---|
| Dark mode toggle | Navbar (persisted) | ✅ Complete |
| EN/AR language toggle + full RTL | Navbar, Layout, i18n | ✅ Complete (see i18n status below) |
| "More" dropdown menu | Navbar — 13 secondary links, desktop + mobile | ✅ Complete |
| Fully responsive mobile design | All pages | ✅ Complete |

---

## 4. Internationalization (i18n) Status

- Two resource files: `src/i18n/en.json` and `src/i18n/ar.json` (~740 keys each), covering nav, homepage, Quran, adhkar, tasbih, hijri calendar, ramadan, zakat, tajweed, mosques, scholars, timeline, kids, learn, blog, books, and the three newest pages (Forum, Daily Challenges, History Map).
- Direction (RTL/LTR) is applied globally via `Layout` and `document.documentElement.dir`; Arabic language switches the font to Arabic.

**Known gaps (current status):**
1. **Navbar** — the three newest links ("Forum", "Daily Challenges", "History Map") are still hardcoded English strings at `Navbar.tsx:45-47`; nav keys for them are not yet in the i18n files.
2. **Forum / Daily Challenge / History Map pages** — translation *keys* exist in both i18n files, but the pages still render mostly hardcoded English strings; they need to be switched to `t()` calls.
3. Quran translations/tafsir editions are English-only; no Arabic tafsir edition is offered yet.

---

## 5. Data & Persistence

| Data | Storage | Notes |
|---|---|---|
| Quran content, search, word-by-word | External APIs | Fetched live, no caching layer beyond React Query |
| Prayer times, mosques | External APIs + geolocation | Requested at runtime |
| Reading progress, bookmarks, tasbih history, adhkar tracking, challenge streaks, forum posts, saved books, theme, language | **localStorage** | Device-local only — not synced between devices or users |
| Forum posts, challenges, badges | Hardcoded demo data + localStorage | No real backend; data resets if storage is cleared |

> ⚠️ **There is no backend.** Everything user-generated lives in the browser. If accounts, cross-device sync, or a real community forum is desired, a backend (e.g., Lovable Cloud) would need to be added — this is the biggest architectural decision for the next phase.

---

## 6. Quality & Testing

- **Build:** ✅ `vite build` passes with no errors.
- **Tests:** Only a single placeholder test exists (`src/test/example.test.ts`). No real test coverage for pages, hooks, or API clients.
- **Lint:** ESLint configured (React hooks + refresh plugins).
- **TypeScript:** Strict mode is **off** (`noImplicitAny: false`, `strictNullChecks: false`) — type safety is loose.

---

## 7. Roadmap / Suggested Next Steps

1. **Wire i18n into Forum, Daily Challenges, and History Map pages** — keys already exist; replace hardcoded strings with `t()` and add nav labels.
2. **Add a backend (Lovable Cloud)** for real forum posts, user accounts, challenge progress sync, and bookmarks.
3. **Add Arabic tafsir/translation editions** in the Quran reader.
4. **Real test coverage** for critical flows (Quran reader, search, zakat calculation).
5. **Tighten TypeScript strictness** gradually.
6. **Publish** the app (currently only a preview URL exists).

---

*Documentation generated 2026-10-13 (Cairo time). Reflects the codebase as of the latest passing build.*
