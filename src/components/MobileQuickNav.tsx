import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Calendar,
  Compass,
  GraduationCap,
  Heart,
  History,
  Home,
  LayoutGrid,
  Map,
  Menu,
  MessageCircle,
  Moon,
  Sparkles,
  Trophy,
  Users,
  Video,
  X,
  BookMarked,
  Coins,
  Library,
  Hash,
} from "lucide-react";
import { useTranslation } from "react-i18next";

const MobileQuickNav = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { t } = useTranslation();

  const links = [
    { label: t("nav.home"), path: "/", icon: Home },
    { label: t("nav.learn"), path: "/learn", icon: GraduationCap },
    { label: t("nav.quran"), path: "/quran", icon: BookOpen },
    { label: t("nav.timeline"), path: "/timeline", icon: History },
    { label: t("nav.kids"), path: "/kids", icon: Sparkles },
    { label: t("nav.scholars"), path: "/scholars", icon: Users },
    { label: t("nav.adhkar"), path: "/adhkar", icon: Heart },
    { label: t("nav.tasbih"), path: "/tasbih", icon: Hash },
    { label: t("nav.hijriCalendar"), path: "/hijri-calendar", icon: Calendar },
    { label: t("nav.books"), path: "/books", icon: Library },
    { label: t("nav.animations"), path: "/animations", icon: Video },
    { label: t("nav.blog"), path: "/blog", icon: BookMarked },
    { label: t("nav.ramadan"), path: "/ramadan", icon: Moon },
    { label: t("nav.zakat"), path: "/zakat", icon: Coins },
    { label: t("nav.tajweed"), path: "/tajweed", icon: BookOpen },
    { label: t("nav.mosques"), path: "/mosques", icon: Compass },
    { label: t("nav.forum"), path: "/forum", icon: MessageCircle },
    { label: t("nav.dailyChallenges"), path: "/daily-challenges", icon: Trophy },
    { label: t("nav.historyMap"), path: "/history-map", icon: Map },
  ];

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label={t("nav.closeMenu")}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-[2px]"
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t("nav.quickNav")}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="fixed inset-x-3 bottom-24 z-[70] max-h-[70vh] overflow-y-auto rounded-2xl border border-border bg-card p-4 shadow-xl"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="h-4 w-4 text-primary" />
                  <h2 className="font-display text-base font-bold text-foreground">{t("nav.quickNav")}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label={t("nav.closeMenu")}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {links.map((link) => {
                  const active = location.pathname === link.path;
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setOpen(false)}
                      className={`flex min-h-[4.5rem] flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-center transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground shadow-md"
                          : "bg-muted/70 text-foreground hover:bg-muted"
                      }`}
                    >
                      <Icon className={`h-5 w-5 shrink-0 ${active ? "opacity-95" : "text-primary"}`} />
                      <span className="line-clamp-2 text-[11px] font-semibold leading-tight">{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-expanded={open}
        aria-label={open ? t("nav.closeMenu") : t("nav.quickNav")}
        onClick={() => setOpen((v) => !v)}
        whileTap={{ scale: 0.92 }}
        className={`fixed bottom-5 end-4 z-[80] flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-colors ${
          open
            ? "bg-foreground text-background"
            : "bg-primary text-primary-foreground"
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? "close" : "open"}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
};

export default MobileQuickNav;
