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

## 8. Additional Feature Suggestions (not yet built)

Features organized by category. Items marked 🌐 need a backend (Lovable Cloud); items marked 📴 work best as an offline-capable PWA.

### Quran & Learning
1. **Hifz (Memorization) Tracker** — pick surahs/ayah ranges to memorize, spaced-repetition review schedule, per-ayah mastery levels (new / learning / memorized), and daily revision queue.
2. **Khatmah Planner** — plan a full Quran reading journey (e.g., finish in 30 / 60 / 90 days), track daily pages read, progress ring per juz, and completion certificate.
3. **Hadith Library** — searchable hadith collection with narrator info and authenticity grades (via Sunnah.com API), bookmarking, and daily hadith on the homepage.
4. **99 Names of Allah (Asma ul Husna)** — beautiful card grid with Arabic name, meaning, transliteration, audio pronunciation, and short reflection for each.
5. **Arabic Alphabet & Language Course** — interactive letter recognition, harakat practice, listening exercises, and quizzes; natural extension of the Kids page.
6. **Seerah Story Module** — chronological, illustrated chapters of the Prophet's ﷺ life with reflection questions at the end of each chapter.
7. **Follow-along Recitation** — highlight the current ayah during audio playback (audio timings available from AlQuran Cloud / everyayah), with adjustable playback speed.
8. **Offline Quran (📴)** — cache downloaded surah audio and translation text so the mushaf reader works with no internet.
9. **Tafsir on Tap** — tap any word in an ayah to see its meaning, root letters, and grammar notes inline.

### Worship & Daily Practice
10. **Qibla Compass Page** — the `QiblaCompass` component already exists; promote it to a standalone `/qibla` route with magnetometer-calibrated needle and distance-to-Kaaba readout.
11. **Missed Prayer (Qada) Tracker** — log and make up missed prayers with counts and a weekly catch-up plan.
12. **Voluntary Fasting Tracker** — track Mondays/Thursdays, white days (13–15 Hijri), Arafah and Ashura fasts with reminders.
13. **Sadaqah & Charity Log** — record charitable giving, set monthly goals, and get gentle reminders; optional Zakat-due date alerts based on the Zakat calculator.
14. **Istikhara & Duas by Situation** — a guided istikhara page plus a browsable dua library (travel, illness, anxiety, exam, rain, etc.) with transliteration and audio.
15. **Prayer Habit Streaks** — connect Prayer Times to the challenge/points system: mark prayers as prayed and earn streak badges.

### Community & Engagement
16. **User Profiles & Leaderboards (🌐)** — avatars, reading stats, challenge points, badges earned; weekly/monthly leaderboards to motivate consistent learning.
17. **Study Circles / Groups (🌐)** — create or join groups with shared khatmah goals, group forum threads, and group progress.
18. **Comments on Blog & Learn Articles (🌐)** — per-article discussion threads with moderation flags.
19. **Mosque Events Board (🌐)** — mosques/communities can post lectures, halaqas, iftars; the Mosque Finder page lists nearby events.
20. **Push Notifications (📴/🌐)** — PWA push for prayer times, daily verse, challenge reminder, and khatmah-due alerts.
21. **Invite & Share Program** — shareable verse/book/article cards with referral links and an "invited friends" counter.

### Kids & Family
22. **Kids Quran Stories** — illustrated, read-aloud story collection of prophets with simple quizzes.
23. **Duas & Adhkar for Kids** — simplified, animated adhkar with sticker rewards.
24. **Parent Dashboard (🌐)** — track a child's challenge streaks, khatmah progress, and quiz scores.

### Content & Media
25. **Video Library** — embedded curated lectures/reminders organized by topic and scholar.
26. **Islamic Podcast Feed** — in-app podcast player with bookmarked episodes.
27. **Downloadable Wallpapers & Printables** — verse art, Ramadan checklists, and dua posters (generated assets + PDF).
28. **Newsletter Signup** — weekly digest of verse of the day, articles, and challenges.

### Technical & Platform
29. **PWA + Offline Mode (📴)** — installable app, service-worker caching for shell + cached surahs, offline bookmarks sync queue.
30. **Admin / Content Panel (🌐)** — manage blog posts, books, adhkar, challenges, and forum moderation without code changes.
31. **Analytics & Insights** — privacy-friendly usage analytics to see which features are used most.
32. **Accessibility Pass** — larger-reading-font setting, high-contrast mode, screen-reader labels on Quran controls, reduced-motion support.
33. **Multi-translation Choice per User (🌐)** — persist preferred translation/tafsir/reciter across devices once accounts exist.

---

*Documentation generated 2026-10-13 (Cairo time). Reflects the codebase as of the latest passing build.*
