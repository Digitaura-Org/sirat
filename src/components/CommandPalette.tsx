import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Languages, Moon, Radio, Search, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { NAV_GROUP_ORDER, NAV_ITEMS } from "@/lib/navItems";
import { fetchSurahList } from "@/lib/quranApi";
import { FALLBACK_STATIONS, stationLabel } from "@/lib/radioApi";
import { useRadio } from "@/contexts/RadioContext";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isDark: boolean;
  onToggleDark: () => void;
  onToggleLang: () => void;
}

/** Global search: pages, all 114 surahs, quick radio stations and settings. */
const CommandPalette = ({ open, onOpenChange, isDark, onToggleDark, onToggleLang }: CommandPaletteProps) => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const radio = useRadio();
  const [query, setQuery] = useState("");
  const trimmed = query.trim();

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "/" && !open) {
        const el = e.target as HTMLElement | null;
        if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
        e.preventDefault();
        onOpenChange(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const { data: surahs = [] } = useQuery({
    queryKey: ["surah-list"],
    queryFn: fetchSurahList,
    enabled: open,
    staleTime: Infinity,
  });

  const run = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder={t("search.placeholder")} value={query} onValueChange={setQuery} />
      <CommandList className="max-h-[60vh]">
        <CommandEmpty>{t("search.empty")}</CommandEmpty>

        {trimmed.length >= 2 && (
          <CommandGroup heading={t("search.groups.content")} forceMount>
            <CommandItem
              forceMount
              value={`__search-quran ${trimmed}`}
              onSelect={() => run(() => navigate(`/quran?q=${encodeURIComponent(trimmed)}`))}
              className="gap-3"
            >
              <Search className="text-primary" />
              <span className="truncate">{t("search.searchQuran", { query: trimmed })}</span>
            </CommandItem>
          </CommandGroup>
        )}

        {NAV_GROUP_ORDER.map((group) => (
          <CommandGroup key={group} heading={t(`search.groups.${group}`)}>
            {NAV_ITEMS.filter((n) => n.group === group).map((item) => {
              const Icon = item.icon;
              const label = t(`nav.${item.navKey}`);
              return (
                <CommandItem
                  key={item.path}
                  value={`${label} ${item.keywords ?? ""} ${item.path}`}
                  onSelect={() => run(() => navigate(item.path))}
                  className="gap-3"
                >
                  <Icon className="text-primary" />
                  <span>{label}</span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        ))}

        <CommandSeparator />
        <CommandGroup heading={t("search.groups.radio")}>
          {FALLBACK_STATIONS.slice(0, 8).map((s) => (
            <CommandItem
              key={s.id}
              value={`radio ${s.name} ${s.nameAr} إذاعة`}
              onSelect={() => run(() => radio.play(s))}
              className="gap-3"
            >
              <Radio className="text-accent" />
              <span className={isArabic ? "font-arabic" : ""}>{stationLabel(s, !!isArabic)}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        {surahs.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading={t("search.groups.surahs")}>
              {surahs.map((s) => (
                <CommandItem
                  key={s.number}
                  value={`surah ${s.number} ${s.englishName} ${s.englishNameTranslation} ${s.name} سورة`}
                  onSelect={() => run(() => navigate(`/quran/${s.number}`))}
                  className="gap-3"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[11px] font-semibold text-primary">
                    {s.number}
                  </span>
                  <span className="flex-1 truncate">{isArabic ? s.name : s.englishName}</span>
                  <span className="text-xs text-muted-foreground">
                    {isArabic ? s.englishName : s.englishNameTranslation}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
        {surahs.length === 0 && open && (
          <CommandGroup heading={t("search.groups.surahs")}>
            <CommandItem value="quran surah القرآن سورة" onSelect={() => run(() => navigate("/quran"))} className="gap-3">
              <BookOpen className="text-primary" />
              <span>{t("search.browseSurahs")}</span>
            </CommandItem>
          </CommandGroup>
        )}

        <CommandSeparator />
        <CommandGroup heading={t("search.groups.settings")}>
          <CommandItem value="theme dark light mode الوضع الليلي" onSelect={() => run(onToggleDark)} className="gap-3">
            {isDark ? <Sun className="text-accent" /> : <Moon className="text-accent" />}
            <span>{isDark ? t("search.lightMode") : t("search.darkMode")}</span>
          </CommandItem>
          <CommandItem value="language arabic english اللغة عربي" onSelect={() => run(onToggleLang)} className="gap-3">
            <Languages className="text-accent" />
            <span>{isArabic ? "Switch to English" : "التبديل إلى العربية"}</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};

export default CommandPalette;
