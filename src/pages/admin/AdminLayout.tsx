import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Calendar,
  Film,
  Home,
  Languages,
  LogOut,
  MessageCircle,
  Settings,
  Users,
  BookMarked,
  Sparkles,
  Hash,
  Menu,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { api, setAuthToken } from "@/lib/api";
import { COLLECTIONS } from "./adminConfig";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const icons: Record<string, typeof Home> = {
  scholars: Users,
  blogPosts: BookOpen,
  books: BookMarked,
  videos: Film,
  adhkar: Sparkles,
  dailyKnowledge: Hash,
  islamicEvents: Calendar,
  tasbihPresets: Hash,
  forumPosts: MessageCircle,
};

const AdminLayout = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [ready, setReady] = useState(false);
  const [username, setUsername] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api
      .me()
      .then((user) => {
        setUsername(user.username);
        setReady(true);
      })
      .catch(() => {
        setAuthToken(null);
        navigate("/admin/login");
      });
  }, [navigate]);

  const logout = () => {
    setAuthToken(null);
    navigate("/admin/login");
  };

  const toggleLang = () => {
    const next = isAr ? "en" : "ar";
    i18n.changeLanguage(next);
    localStorage.setItem("lang", next);
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = next;
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        {t("admin.loadingAdmin")}
      </div>
    );
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
      isActive
        ? "bg-primary text-primary-foreground"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    );

  const sidebar = (
    <>
      <div className="px-4 py-5 border-b border-border">
        <Link to="/admin" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <div className="w-8 h-8 rounded-full gradient-hero flex items-center justify-center font-arabic text-sm text-primary-foreground">
            س
          </div>
          <div>
            <p className="font-display font-bold text-foreground leading-none">{t("admin.title")}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{username}</p>
          </div>
        </Link>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <NavLink to="/admin" end className={navLinkClass} onClick={() => setOpen(false)}>
          <Home className="w-4 h-4" /> {t("admin.dashboard")}
        </NavLink>
        {COLLECTIONS.map((c) => {
          const Icon = icons[c.name] || BookOpen;
          return (
            <NavLink
              key={c.name}
              to={`/admin/${c.name}`}
              className={navLinkClass}
              onClick={() => setOpen(false)}
            >
              <Icon className="w-4 h-4" /> {t(`admin.collections.${c.name}.label`, { defaultValue: c.label })}
            </NavLink>
          );
        })}
        <NavLink to="/admin/settings" className={navLinkClass} onClick={() => setOpen(false)}>
          <Settings className="w-4 h-4" /> {t("admin.settings")}
        </NavLink>
      </nav>
      <div className="p-3 border-t border-border space-y-2">
        <Button variant="outline" className="w-full justify-start gap-2" onClick={toggleLang}>
          <Languages className="w-4 h-4" />
          {isAr ? "English" : "العربية"}
        </Button>
        <Button variant="outline" className="w-full justify-start" asChild>
          <Link to="/" target="_blank">
            {t("admin.viewSite")}
          </Link>
        </Button>
        <Button variant="ghost" className="w-full justify-start text-destructive" onClick={logout}>
          <LogOut className="w-4 h-4 me-2" /> {t("admin.logout")}
        </Button>
      </div>
    </>
  );

  return (
    <div
      className={`min-h-screen bg-background flex ${isAr ? "font-arabic" : ""}`}
      dir={isAr ? "rtl" : "ltr"}
    >
      <aside className="hidden lg:flex w-64 border-e border-border bg-card flex-col shrink-0">
        {sidebar}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setOpen(false)} />
          <aside className="absolute start-0 top-0 bottom-0 w-72 bg-card flex flex-col shadow-xl">
            <button
              className="absolute top-4 end-4 text-muted-foreground"
              onClick={() => setOpen(false)}
              aria-label={t("admin.closeMenu")}
            >
              <X className="w-5 h-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-border">
          <Button variant="ghost" size="icon" onClick={() => setOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <span className="font-display font-bold">{t("admin.dashboard")}</span>
          <Button variant="ghost" size="sm" className="ms-auto gap-1" onClick={toggleLang}>
            <Languages className="w-4 h-4" />
            {isAr ? "EN" : "ع"}
          </Button>
        </header>
        <main className="flex-1 p-4 md:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
