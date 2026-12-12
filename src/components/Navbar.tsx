import { useState, useRef, useEffect } from "react";
import { visibleLinks } from "@/lib/hiddenSections";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Moon, Sun, Search, Languages, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import CommandPalette from "./CommandPalette";
import { useRadio } from "@/contexts/RadioContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { status: radioStatus } = useRadio();
  const radioLive = radioStatus === "playing";
  const moreRef = useRef<HTMLDivElement>(null);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("sirat-dark-mode");
      if (saved !== null) return saved === "true";
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const isAr = i18n.language === "ar";

  const primaryLinks = [
    { label: t("nav.home"), path: "/" },
    { label: t("nav.learn"), path: "/learn" },
    { label: t("nav.quran"), path: "/quran" },
    { label: t("nav.radio"), path: "/radio" },
    { label: t("nav.salah"), path: "/salah" },
    { label: t("nav.kids"), path: "/kids" },
  ];

  const moreLinks = visibleLinks([
    { label: t("nav.khatmah"), path: "/khatmah" },
    { label: t("nav.names"), path: "/names" },
    { label: t("nav.adhkar"), path: "/adhkar" },
    { label: t("nav.tasbih"), path: "/tasbih" },
    { label: t("nav.hijriCalendar"), path: "/hijri-calendar" },
    { label: t("nav.timeline"), path: "/timeline" },
    { label: t("nav.scholars"), path: "/scholars" },
    { label: t("nav.books"), path: "/books" },
    { label: t("nav.animations"), path: "/animations" },
    { label: t("nav.blog"), path: "/blog" },
    { label: t("nav.ramadan"), path: "/ramadan" },
    { label: t("nav.zakat"), path: "/zakat" },
    { label: t("nav.tajweed"), path: "/tajweed" },
    { label: t("nav.mosques"), path: "/mosques" },
    { label: t("nav.forum"), path: "/notes" },
    { label: t("nav.dailyChallenges"), path: "/daily-challenges" },
    { label: t("nav.historyMap"), path: "/history-map" },
  ]);

  const allLinks = [...primaryLinks, ...moreLinks];
  const isMoreActive = moreLinks.some((l) => location.pathname === l.path);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setMoreOpen(false);
    setIsOpen(false);
    setMobileMoreOpen(false);
  }, [location.pathname]);

  const toggleDark = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("sirat-dark-mode", String(next));
  };

  const toggleLang = () => {
    const newLang = isAr ? "en" : "ar";
    i18n.changeLanguage(newLang);
    localStorage.setItem("lang", newLang);
    document.documentElement.dir = newLang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = newLang;
  };

  return (
    <>
      <div className="gradient-night text-white text-center py-1.5 text-sm">
        <span className="font-arabic text-base" dir="rtl" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</span>
      </div>

      <nav className="sticky top-0 z-50 glass-card border-b">
        <div className="gold-line" />
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center shadow-md">
                <span className="text-white font-arabic font-bold text-xl">س</span>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-2xl font-bold text-foreground leading-tight">Sirat</span>
                <span className="text-[10px] text-muted-foreground -mt-0.5 tracking-wider uppercase">{t("nav.pathOfKnowledge")}</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-0.5">
              {primaryLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-2.5 xl:px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors relative inline-flex items-center gap-1.5 ${
                    location.pathname === link.path
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {link.path === "/radio" && radioLive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" aria-hidden />
                  )}
                  {link.label}
                </Link>
              ))}

              {/* More Dropdown */}
              <div className="relative" ref={moreRef}>
                <button
                  onClick={() => setMoreOpen(!moreOpen)}
                  className={`px-2.5 xl:px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                    isMoreActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {t("nav.more") || "More"}
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`} />
                </button>

                <AnimatePresence>
                  {moreOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full mt-2 end-0 w-[26rem] bg-popover border border-border rounded-2xl shadow-xl overflow-hidden z-50"
                    >
                      <div className="grid grid-cols-2 gap-0.5 p-2">
                        {moreLinks.map((link) => (
                          <Link
                            key={link.path}
                            to={link.path}
                            className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                              location.pathname === link.path
                                ? "bg-primary/10 text-primary"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            }`}
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={toggleLang}
                className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex items-center gap-1 text-sm font-medium"
                aria-label="Toggle language"
              >
                <Languages className="w-5 h-5" />
                <span className="hidden sm:inline">{isAr ? "EN" : "عربي"}</span>
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="p-2 sm:ps-3 sm:pe-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted sm:border sm:border-border transition-colors flex items-center gap-2"
                aria-label={t("search.open")}
              >
                <Search className="w-5 h-5 sm:w-4 sm:h-4" />
                <span className="hidden xl:inline text-sm">{t("search.short")}</span>
                <kbd className="hidden xl:inline rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">Ctrl K</kbd>
              </button>
              <button
                onClick={toggleDark}
                aria-label={isDark ? t("search.lightMode") : t("search.darkMode")}
                className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-border"
            >
              <div className="container mx-auto px-4 py-3 space-y-1">
                {primaryLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`block px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                      location.pathname === link.path
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}

                {/* Mobile More Section */}
                <button
                  onClick={() => setMobileMoreOpen(!mobileMoreOpen)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isMoreActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {t("nav.more") || "More"}
                  <ChevronDown className={`w-4 h-4 transition-transform ${mobileMoreOpen ? "rotate-180" : ""}`} />
                </button>

                <AnimatePresence>
                  {mobileMoreOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="ps-3 space-y-1 border-s-2 border-primary/20 ms-3">
                        {moreLinks.map((link) => (
                          <Link
                            key={link.path}
                            to={link.path}
                            onClick={() => setIsOpen(false)}
                            className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                              location.pathname === link.path
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            }`}
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
      <CommandPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        isDark={isDark}
        onToggleDark={toggleDark}
        onToggleLang={toggleLang}
      />
    </>
  );
};

export default Navbar;
