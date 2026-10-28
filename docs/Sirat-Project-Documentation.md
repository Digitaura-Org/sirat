# Sirat — Project Documentation & Status

> **Sirat** (Path of Knowledge) — a bilingual (English/Arabic) Islamic education web application with full RTL support. It brings Quran and Hadith study, structured learning, kids activities, daily worship tools, community features, and a CMS-backed content API into one product.
>
> **Build status:** ✅ Passing  
> **Publish / deploy:** Documented for Contabo + aaPanel (`docs/DEPLOY-CONTABO-AAPANEL.md`)

---

## Project description

**Sirat** is an Islamic learning companion for students, families, and lifelong learners. The first experience is bilingual and RTL-aware: users can switch English and Arabic at any time, read the Quran with audio recitation, translations, word-by-word meanings, search, bookmarks, and reading progress, and browse major Hadith collections. Around that core sit Learn modules, a kids zone with interactive activities, timeline and scholars content, books and educational videos, blog articles, and worship utilities — adhkar, digital tasbih, Hijri calendar, Ramadan tracker, zakat calculator, mosque finder, prayer times, and qibla.

Engagement layers include a moderated-style forum (API-backed posts), gamified daily challenges with streaks and badges, an interactive history map of Islam’s spread, and shareable ayah images (canvas + optional publish via the API). Editable site content (scholars, blog, books, videos, events, forum posts, homepage settings, and more) is managed through a JWT-protected **admin panel** backed by **Node/Express + MySQL**. Quran, Hadith, prayer times, and mosque data still come from public APIs; personal progress (bookmarks, challenges, many guest actions) remains in the browser via localStorage.

---

## 1. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript 5 (Vite 7) |
| Styling | Tailwind CSS v3 + shadcn/ui (Radix primitives) |
| Animations | Framer Motion |
| Routing | React Router DOM v7 (client-side; ~25 route entries) |
| State / data fetching | TanStack React Query |
| Internationalization | i18next + react-i18next (EN / AR with RTL) |
| Maps | Leaflet (mosque finder, history map) |
| Forms | React Hook Form + Zod |
| Toasts | sonner + shadcn toaster |
| Testing | Vitest + Testing Library (jsdom) |
| Backend API | **Express 5** (`server/`) on port 4000 |
| Database | **MySQL 8** (`mysql2`) |
| Auth (admin) | JWT (`jsonwebtoken`) + bcryptjs |
| Dev orchestration | concurrently (Vite `:8080` + API `:4000`) |

### External / third-party APIs
- **AlQuran Cloud API** (`api.alquran.cloud`) — surahs, ayahs, audio, translations/tafsir, search
- **Quran.com API v4** (`api.quran.com`) — word-by-word verse data
- **Hadith sources** (via `hadithApi.ts`) — jsDelivr hadith-api + Ummah API (Bukhari, Muslim, Abu Dawud, Tirmidhi)
- **Aladhan API** — prayer times
- **Nominatim / Overpass** — reverse geocode + mosque finder

### First-party API
- Base URL: `VITE_API_URL` or `/api` (Vite proxies `/api`, `/uploads`, `/share` → `:4000`)
- Health: `GET /api/health` (includes MySQL check)
- Auth, CRUD for CMS collections, site settings, stats, ayah share publish (`POST /api/share`)

---

## 2. Project Structure

```
src/
├── App.tsx                 # Public + admin routes
├── main.tsx                # Entry (imports i18n)
├── components/             # Feature + layout components (+ ui/ shadcn)
│   ├── Layout / Navbar / Footer / MobileQuickNav / ScrollToTop
│   ├── AyahCard / ShareAyahDialog / WordByWordView / QuranSearchView
│   ├── HadithCollectionView
│   ├── PrayerTimes / QiblaCompass / VerseOfTheDay
│   ├── SurahListView / JuzListView / SurahSelector
│   ├── AudioControls / ReciterSelector / TafsirSelector
│   ├── MiniGames / IslamicQuiz / SectionCard / IslamicHeader / NavLink
│   └── ui/                 # shadcn primitives
├── hooks/
│   ├── useContent.ts / useSettings   # React Query → MySQL API content
│   ├── useReadingProgress.ts         # Last-read surah/ayah (localStorage)
│   ├── useAyahBookmarks.ts           # Saved verses (localStorage)
│   ├── useBookmarks.ts               # Learn-module bookmarks
│   ├── useAudioPlayer.ts             # Recitation playback
│   ├── useArabicSpeech.ts            # Arabic TTS
│   └── use-toast.ts / use-mobile.tsx
├── lib/
│   ├── api.ts              # Admin/content client (JWT, CRUD, settings, stats)
│   ├── quranApi.ts         # Quran APIs + reciter/tafsir lists
│   ├── hadithApi.ts        # Hadith collections (+ hadithSections.json)
│   ├── ayahShareImage.ts   # Canvas share image + publish helper
│   ├── kidsActivities.tsx  # Kids activity metadata / routes
│   └── utils.ts
├── i18n/
│   ├── index.ts            # i18next init (language in localStorage)
│   └── en.json / ar.json   # ~1134 lines each
└── pages/                  # Public pages + admin/ + NotFound

server/
├── index.js                # Express app entry
├── auth.js                 # Admin login / JWT
├── db.js / config.js       # MySQL pool + env
├── share.js                # Ayah share image uploads
├── migrate.js / seed.js / schema.sql
└── uploads/                # Generated share images (runtime)
```

---

## 3. Pages & Feature Inventory

### Quran & Learning

| Route | Page | What it does | Status |
|---|---|---|---|
| `/` | Index | Hero (CMS settings), section cards, verse of the day, prayer times, qibla, daily knowledge from API | ✅ Complete |
| `/quran` | QuranPage | Mushaf reader + **Hadith** tab: surah/juz lists, audio (8 reciters), translations/tafsir, word-by-word, search, bookmarks, reading progress, ayah share | ✅ Complete |
| `/learn` | LearnPage | Structured learning modules with lessons, quizzes, lesson bookmarks | ✅ Complete |
| `/timeline` | TimelinePage | Islamic history timeline (i18n-driven) | ✅ Complete |
| `/scholars` | ScholarsPage | Scholar biographies (API + fallback) | ✅ Complete |
| `/kids` | KidsPage | Kids hub: activity links + inline quiz | ✅ Complete |
| `/kids/:activityKey` | KidsActivityPage | Activity router (prophets, companions, quizzes, games, Arabic, duas) | ✅ Complete |
| `/animations` | AnimationPage | Educational video gallery from API | ✅ Complete |
| `/tajweed` | TajweedPage | Tajweed rules guide (static) | ✅ Complete |
| `/blog` | BlogPage | Articles from API merged with i18n posts | ✅ Complete |
| `/books` | BooksPage | Islamic PDF library — view, bookmark, share (API + fallback) | ✅ Complete |

### Worship Tools

| Route | Page | What it does | Status |
|---|---|---|---|
| `/adhkar` | AdhkarPage | Morning/evening/situational dhikr with transliteration & local completion tracking | ✅ Complete (*content still from i18n, not CMS — see gaps*) |
| `/tasbih` | TasbihPage | Digital tasbih — presets from API, customizable targets, history | ✅ Complete |
| `/hijri-calendar` | HijriCalendarPage | Hijri dates + Islamic events from API | ✅ Complete |
| `/ramadan` | RamadanPage | Fasting schedule, suhoor/iftar, Quran goals (local) | ✅ Complete |
| `/zakat` | ZakatPage | Zakat calculator (savings, gold, silver, investments) | ✅ Complete |
| `/mosques` | MosquePage | Geolocation + Overpass + Leaflet mosque finder | ✅ Complete |

### Community & Engagement

| Route | Page | What it does | Status |
|---|---|---|---|
| `/forum` | ForumPage | Q&A — categories (fiqh, aqeedah, tafsir, hadith, seerah, general); API posts + localStorage votes/guest posts | ✅ Complete |
| `/daily-challenges` | DailyChallengePage | Quiz/action/reflection challenges, streaks, points, badges (localStorage + i18n) | ✅ Complete |
| `/history-map` | HistoryMapPage | Interactive map of Islam’s spread across eras (Leaflet) | ✅ Complete |

### Admin (CMS)

| Route | Page | What it does | Status |
|---|---|---|---|
| `/admin/login` | AdminLogin | JWT login (seeded default: `admin` / `admin123`) | ✅ Complete |
| `/admin` | AdminDashboard | Stats overview | ✅ Complete |
| `/admin/settings` | AdminSettings | Site hero/footer and related settings | ✅ Complete |
| `/admin/:collection` | AdminCollection | CRUD for CMS collections | ✅ Complete |

**Admin collections:** scholars, blogPosts, books, videos, adhkar, dailyKnowledge, islamicEvents, tasbihPresets, forumPosts.

### Global Features

| Feature | Where | Status |
|---|---|---|
| Dark mode toggle | Navbar (persisted) | ✅ Complete |
| EN/AR language toggle + full RTL | Navbar, Layout, i18n | ✅ Complete |
| “More” dropdown + MobileQuickNav | Navbar / FAB | ✅ Complete |
| Ayah share image + social/native share | ShareAyahDialog | ✅ Complete |
| Responsive layout | All pages | ✅ Complete |

---

## 4. Internationalization (i18n) Status

- Resource files: `src/i18n/en.json` and `src/i18n/ar.json` (~1134 lines each).
- Coverage includes nav (including Forum, Daily Challenges, History Map), homepage, Quran, worship tools, kids, learn, blog, books, forum, challenges, history map, and admin strings.
- Direction (RTL/LTR) is applied via `Layout` / `document.documentElement.dir`; Arabic switches to an Arabic-friendly font.

**Known gaps:**
1. **Adhkar CMS wiring** — admin can CRUD `adhkar`, but `AdhkarPage` still reads primarily from i18n, not `useContent("adhkar")`.
2. **Some leftover hardcoded English** — e.g. `NotFound`; occasional page-level strings may still bypass `t()`.
3. **Quran tafsir/translation editions** in the reader are English-focused; no Arabic tafsir edition is offered yet.

---

## 5. Data & Persistence

| Data | Storage | Notes |
|---|---|---|
| Scholars, blog, books, videos, events, tasbih presets, forum posts, daily knowledge, site settings | **MySQL via Express API** | Managed in `/admin` |
| Quran content, search, word-by-word | External APIs | React Query client cache only |
| Hadith collections | External APIs + local section JSON | Fetched at runtime |
| Prayer times, mosques | External APIs + geolocation | Requested at runtime |
| Reading progress, ayah/lesson bookmarks, tasbih history, adhkar tracking, challenge streaks/badges, guest forum votes/posts, theme, language | **localStorage** | Device-local; not synced across devices |
| Published ayah share images | Server `uploads/` | Via `POST /api/share` |

> Personal progress and guest community actions are still browser-local. End-user accounts and cross-device sync are the main remaining product/backend decision.

---

## 6. Local development & deploy

**Requirements:** Node.js 20+, MySQL 8.

```sh
cp .env.example .env
npm ci
npm run db:setup    # migrate + seed (fresh DB only; re-seed wipes content)
npm run dev         # web :8080 + API :4000
```

Env keys (see `.env.example`): `MYSQL_*`, `PORT`, `JWT_SECRET`. Leave `VITE_API_URL` unset in same-origin deploys so the app uses `/api`.

**Production:** Static `dist/` + Node API behind Nginx — see [DEPLOY-CONTABO-AAPANEL.md](./DEPLOY-CONTABO-AAPANEL.md).

---

## 7. Quality & Testing

- **Build:** `vite build` expected to pass.
- **Tests:** Placeholder only (`src/tests/example.test.ts`). No real coverage for pages, hooks, or API clients.
- **Lint:** ESLint (React hooks + refresh plugins).
- **TypeScript:** Strict mode is **off** (`strict: false`, `noImplicitAny: false`, `strictNullChecks: false`).

---

## 8. Roadmap / Suggested Next Steps

1. **Wire AdhkarPage to CMS** — consume `useContent("adhkar")` with i18n fallback.
2. **End-user accounts / sync** — bookmarks, challenges, forum identity across devices.
3. **Arabic tafsir/translation editions** in the Quran reader.
4. **Real test coverage** for critical flows (Quran reader, zakat, API client, admin auth).
5. **Tighten TypeScript strictness** gradually.
6. **Polish i18n leftovers** (NotFound and any remaining hardcoded UI).
7. **PWA / offline** for mushaf shell and cached surahs (optional).

### Longer-term feature ideas (not built)

- Hifz / spaced-repetition memorization tracker; khatmah planner
- 99 Names of Allah; richer seerah story module; follow-along ayah highlighting during audio
- Standalone `/qibla` page (compass already on home); qada / voluntary fasting trackers
- Study circles, leaderboards, push notifications (need accounts + PWA)
- Accessibility pass (reading font size, high contrast, reduced motion)

---

*Documentation updated 2026-10-28. Reflects the codebase including Express/MySQL admin CMS, Hadith tab, KidsActivity routes, and ayah share.*
