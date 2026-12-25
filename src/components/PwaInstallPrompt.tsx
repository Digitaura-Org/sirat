import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { useTranslation } from "react-i18next";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "sirat-pwa-install-dismissed";
const VISITS_KEY = "sirat-visits";

const PwaInstallPrompt = () => {
  const { t } = useTranslation();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(DISMISS_KEY) === "1") return;
    if (window.matchMedia("(display-mode: standalone)").matches) return;

    // Don't cover the page on a first look: offer install on a return visit, or after a while.
    let visits = Number(localStorage.getItem(VISITS_KEY) || "0");
    if (!sessionStorage.getItem(VISITS_KEY)) {
      visits += 1;
      localStorage.setItem(VISITS_KEY, String(visits));
      sessionStorage.setItem(VISITS_KEY, "1");
    }
    let timer: number | undefined;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      if (visits >= 2) setVisible(true);
      else timer = window.setTimeout(() => setVisible(true), 45_000);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem(DISMISS_KEY, "1");
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    setVisible(false);
    if (outcome === "accepted") localStorage.setItem(DISMISS_KEY, "1");
  };

  if (!visible || !deferred) return null;

  return (
    <div
      className="fixed bottom-24 lg:bottom-6 inset-x-4 z-[60] mx-auto max-w-md"
      role="dialog"
      aria-label={t("pwa.installTitle")}
    >
      <div className="glass-card border shadow-lg rounded-2xl p-4 flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl surface-brand flex items-center justify-center shrink-0 shadow-md">
          <span className="text-primary-foreground font-arabic font-bold text-xl">س</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display font-semibold text-foreground leading-tight">
            {t("pwa.installTitle")}
          </p>
          <p className="text-sm text-muted-foreground mt-0.5">{t("pwa.installBody")}</p>
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={install}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium px-3 py-1.5 hover:opacity-90 transition-opacity"
            >
              <Download className="w-4 h-4" />
              {t("pwa.install")}
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="text-sm text-muted-foreground px-2 py-1.5 hover:text-foreground transition-colors"
            >
              {t("pwa.notNow")}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="text-muted-foreground hover:text-foreground p-1 shrink-0"
          aria-label={t("pwa.dismiss")}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default PwaInstallPrompt;
