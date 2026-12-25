import { useTranslation } from "react-i18next";

interface IslamicHeaderProps {
  title: string;
  subtitle?: string;
  arabicText?: string;
  className?: string;
  compact?: boolean;
}

/**
 * Page title block: start-aligned, compact, with the Arabic name set on the
 * opposite side and a thin brass rule underneath. No gradients or ornaments,
 * so the page content begins near the top of the screen.
 */
const IslamicHeader = ({ title, subtitle, arabicText, className = "", compact = false }: IslamicHeaderProps) => {
  const { i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  // In Arabic the title is already Arabic, so the extra line would repeat it.
  const showArabic = Boolean(arabicText) && !isAr;
  // Short names sit beside the title; longer ayat get their own line.
  const arabicInline = showArabic && (arabicText?.length ?? 0) <= 18;

  return (
    <header className={`text-start ${className}`}>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h1
            className={`font-display font-bold text-foreground leading-tight text-balance ${
              compact ? "text-2xl md:text-3xl" : "text-3xl md:text-4xl"
            }`}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 text-sm md:text-base text-muted-foreground max-w-2xl text-pretty">{subtitle}</p>
          )}
        </div>
        {arabicInline && (
          <p
            className={`font-arabic text-brass shrink-0 leading-none pb-1 ${compact ? "text-xl md:text-2xl" : "text-2xl md:text-3xl"}`}
            dir="rtl"
            lang="ar"
          >
            {arabicText}
          </p>
        )}
      </div>
      {showArabic && !arabicInline && (
        <p className="mt-2 font-arabic text-xl md:text-2xl text-brass leading-relaxed text-start" dir="rtl" lang="ar">
          {arabicText}
        </p>
      )}
      <div className="rule-brass mt-4" />
    </header>
  );
};

export default IslamicHeader;
