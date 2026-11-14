import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import Index from "./pages/Index";
import TimelinePage from "./pages/TimelinePage";
import LearnPage from "./pages/LearnPage";
import KidsPage from "./pages/KidsPage";
import KidsActivityPage from "./pages/KidsActivityPage";
import QuranPage from "./pages/QuranPage";
import ScholarsPage from "./pages/ScholarsPage";
import BlogPage from "./pages/BlogPage";
import AnimationPage from "./pages/AnimationPage";
import BooksPage from "./pages/BooksPage";
import AdhkarPage from "./pages/AdhkarPage";
import HijriCalendarPage from "./pages/HijriCalendarPage";
import TasbihPage from "./pages/TasbihPage";
import SalahPage from "./pages/SalahPage";
import RamadanPage from "./pages/RamadanPage";
import ZakatPage from "./pages/ZakatPage";
import TajweedPage from "./pages/TajweedPage";
import MosquePage from "./pages/MosquePage";
import ForumPage from "./pages/ForumPage";
import DailyChallengePage from "./pages/DailyChallengePage";
import HistoryMapPage from "./pages/HistoryMapPage";
import RadioPage from "./pages/RadioPage";
import KhatmahPage from "./pages/KhatmahPage";
import NamesOfAllahPage from "./pages/NamesOfAllahPage";
import { RadioProvider } from "./contexts/RadioContext";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCollection from "./pages/admin/AdminCollection";
import AdminSettings from "./pages/admin/AdminSettings";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <RadioProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/kids" element={<KidsPage />} />
          <Route path="/kids/:activityKey" element={<KidsActivityPage />} />
          <Route path="/quran" element={<QuranPage />} />
          <Route path="/scholars" element={<ScholarsPage />} />
          <Route path="/animations" element={<AnimationPage />} />
          <Route path="/books" element={<BooksPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/adhkar" element={<AdhkarPage />} />
          <Route path="/hijri-calendar" element={<HijriCalendarPage />} />
          <Route path="/tasbih" element={<TasbihPage />} />
          <Route path="/salah" element={<SalahPage />} />
          <Route path="/ramadan" element={<RamadanPage />} />
          <Route path="/zakat" element={<ZakatPage />} />
          <Route path="/tajweed" element={<TajweedPage />} />
          <Route path="/mosques" element={<MosquePage />} />
          <Route path="/forum" element={<ForumPage />} />
          <Route path="/daily-challenges" element={<DailyChallengePage />} />
          <Route path="/history-map" element={<HistoryMapPage />} />
          <Route path="/radio" element={<RadioPage />} />
          <Route path="/khatmah" element={<KhatmahPage />} />
          <Route path="/names" element={<NamesOfAllahPage />} />

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path=":collection" element={<AdminCollection />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
    </RadioProvider>
  </QueryClientProvider>
);

export default App;
