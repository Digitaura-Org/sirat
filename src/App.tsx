import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import RouteMetaSync from "./components/RouteMetaSync";
import Index from "./pages/Index";
import { RadioProvider } from "./contexts/RadioContext";
import AdhanScheduler from "./components/AdhanScheduler";
import { startAutoSync } from "./lib/sync";

startAutoSync();
import { isHiddenPath } from "./lib/hiddenSections";

// Every page but the home page loads on demand, so the first visit downloads only what it shows.
const TimelinePage = lazy(() => import("./pages/TimelinePage"));
const LearnPage = lazy(() => import("./pages/LearnPage"));
const KidsPage = lazy(() => import("./pages/KidsPage"));
const KidsActivityPage = lazy(() => import("./pages/KidsActivityPage"));
const QuranPage = lazy(() => import("./pages/QuranPage"));
const ScholarsPage = lazy(() => import("./pages/ScholarsPage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const AnimationPage = lazy(() => import("./pages/AnimationPage"));
const BooksPage = lazy(() => import("./pages/BooksPage"));
const AdhkarPage = lazy(() => import("./pages/AdhkarPage"));
const HijriCalendarPage = lazy(() => import("./pages/HijriCalendarPage"));
const TasbihPage = lazy(() => import("./pages/TasbihPage"));
const SalahPage = lazy(() => import("./pages/SalahPage"));
const RamadanPage = lazy(() => import("./pages/RamadanPage"));
const ZakatPage = lazy(() => import("./pages/ZakatPage"));
const TajweedPage = lazy(() => import("./pages/TajweedPage"));
const MosquePage = lazy(() => import("./pages/MosquePage"));
const NotesPage = lazy(() => import("./pages/NotesPage"));
const DailyChallengePage = lazy(() => import("./pages/DailyChallengePage"));
const HistoryMapPage = lazy(() => import("./pages/HistoryMapPage"));
const RadioPage = lazy(() => import("./pages/RadioPage"));
const KhatmahPage = lazy(() => import("./pages/KhatmahPage"));
const HifzPage = lazy(() => import("./pages/HifzPage"));
const TrackerPage = lazy(() => import("./pages/TrackerPage"));
const AccountPage = lazy(() => import("./pages/AccountPage"));
const NamesOfAllahPage = lazy(() => import("./pages/NamesOfAllahPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminCollection = lazy(() => import("./pages/admin/AdminCollection"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));

const queryClient = new QueryClient();

const PageFallback = () => (
  <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-live="polite">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    <span className="sr-only">Loading…</span>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <RadioProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <RouteMetaSync />
        <AdhanScheduler />
        <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/kids" element={<KidsPage />} />
          <Route path="/kids/:activityKey" element={<KidsActivityPage />} />
          <Route path="/quran" element={<QuranPage />} />
          <Route path="/quran/:surah" element={<QuranPage />} />
          <Route path="/quran/:surah/:ayah" element={<QuranPage />} />
          <Route path="/scholars" element={<ScholarsPage />} />
          {/* Hidden sections (src/lib/hiddenSections.ts) fall through to the not-found page. */}
          {!isHiddenPath("/animations") && <Route path="/animations" element={<AnimationPage />} />}
          {!isHiddenPath("/books") && <Route path="/books" element={<BooksPage />} />}
          {!isHiddenPath("/blog") && <Route path="/blog" element={<BlogPage />} />}
          <Route path="/adhkar" element={<AdhkarPage />} />
          <Route path="/hijri-calendar" element={<HijriCalendarPage />} />
          <Route path="/tasbih" element={<TasbihPage />} />
          <Route path="/salah" element={<SalahPage />} />
          <Route path="/ramadan" element={<RamadanPage />} />
          <Route path="/zakat" element={<ZakatPage />} />
          <Route path="/tajweed" element={<TajweedPage />} />
          <Route path="/mosques" element={<MosquePage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/forum" element={<Navigate to="/notes" replace />} />
          <Route path="/daily-challenges" element={<DailyChallengePage />} />
          <Route path="/history-map" element={<HistoryMapPage />} />
          <Route path="/radio" element={<RadioPage />} />
          <Route path="/khatmah" element={<KhatmahPage />} />
          <Route path="/hifz" element={<HifzPage />} />
          <Route path="/tracker" element={<TrackerPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/names" element={<NamesOfAllahPage />} />
          <Route path="/privacy" element={<LegalPage kind="privacy" />} />
          <Route path="/terms" element={<LegalPage kind="terms" />} />

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path=":collection" element={<AdminCollection />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
    </RadioProvider>
  </QueryClientProvider>
);

export default App;
