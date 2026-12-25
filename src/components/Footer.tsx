import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { visibleLinks } from "@/lib/hiddenSections";

const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || "";

const Footer = () => {
  const { t } = useTranslation();

  const footerLinks = {
    [t("footer.learn")]: [
      { label: t("footer.pillarsOfIslam"), path: "/learn" },
      { label: t("footer.seerah"), path: "/learn" },
      { label: t("footer.islamicHistory"), path: "/timeline" },
      { label: t("footer.fiqhBasics"), path: "/learn" },
    ],
    [t("footer.explore")]: [
      { label: t("footer.quran"), path: "/quran" },
      { label: t("nav.radio"), path: "/radio" },
      { label: t("nav.khatmah"), path: "/khatmah" },
      { label: t("nav.names"), path: "/names" },
      { label: t("footer.scholars"), path: "/scholars" },
      { label: t("footer.blog"), path: "/blog" },
    ],
    [t("footer.kids")]: [
      { label: t("footer.kidsZone"), path: "/kids" },
      { label: t("footer.islamicStories"), path: "/kids" },
      { label: t("footer.quizzes"), path: "/kids" },
      { label: t("footer.animations"), path: "/animations" },
    ],
  };

  for (const key of Object.keys(footerLinks)) footerLinks[key] = visibleLinks(footerLinks[key]);

  return (
    <footer className="bg-card border-t border-border islamic-geo-pattern relative">
      <div className="gold-line" />
      <div className="container mx-auto px-4 py-14">
        <div className="text-center mb-12">
          <p className="font-arabic text-2xl text-accent/90 mb-2" dir="rtl" lang="ar">
            إِنَّمَا يَخْشَى ٱللَّهَ مِنْ عِبَادِهِ ٱلْعُلَمَـٰٓؤُا۟
          </p>
          <p className="text-xs text-muted-foreground italic">{t("footer.verse")}</p>
          <div className="ornamental-divider max-w-xs mx-auto mt-4">
            <span className="text-accent text-sm">✦</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl surface-night flex items-center justify-center">
                <span className="text-brass font-arabic font-bold text-xl leading-none" aria-hidden>س</span>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-2xl font-bold text-foreground leading-tight">Sirat</span>
                <span className="text-[10px] text-muted-foreground tracking-wider uppercase">{t("nav.pathOfKnowledge")}</span>
              </div>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">{t("footer.description")}</p>
            <p className="font-arabic text-sm text-muted-foreground/70" dir="rtl" lang="ar">
              ٱلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ ٱللَّهِ وَبَرَكَاتُهُ
            </p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-display text-lg font-bold text-foreground mb-4">{title}</h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1.5 group"
                    >
                      <span className="w-1 h-1 rounded-full bg-accent/50 group-hover:bg-primary transition-colors" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="gold-line mt-12 mb-6" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">{t("footer.copyright")}</p>
          <nav aria-label={t("legal.nav")} className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
            <Link to="/privacy" className="text-muted-foreground hover:text-primary">{t("legal.privacy")}</Link>
            <Link to="/terms" className="text-muted-foreground hover:text-primary">{t("legal.terms")}</Link>
            {CONTACT_EMAIL ? (
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-muted-foreground hover:text-primary">{t("legal.contact")}</a>
            ) : (
              <Link to="/privacy#contact" className="text-muted-foreground hover:text-primary">{t("legal.contact")}</Link>
            )}
          </nav>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            {t("footer.madeWith")} <Heart className="w-4 h-4 text-accent fill-accent" /> {t("footer.forUmmah")}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
