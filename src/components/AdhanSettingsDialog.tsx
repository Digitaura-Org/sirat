import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pause, Play } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { PRAYER_ARABIC, PRAYER_PERIODS } from "@/lib/prayerPeriod";
import { playAdhan, stopAdhan, useAdhanSettings, type AdhanSettings, type AdhanSound } from "@/lib/adhan";

const SOUNDS: AdhanSound[] = ["adhan1", "adhan2", "adhan3", "tone", "silent"];
const REMINDERS: AdhanSettings["reminderMinutes"][] = [0, 10, 15, 30];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AdhanSettingsDialog = ({ open, onOpenChange }: Props) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const [settings, save] = useAdhanSettings();
  const [previewing, setPreviewing] = useState<AdhanSound | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const update = (patch: Partial<AdhanSettings>) => save({ ...settings, ...patch });

  const toggleEnabled = async (on: boolean) => {
    if (on && "Notification" in window && Notification.permission !== "granted") {
      const perm = await Notification.requestPermission();
      setPermissionDenied(perm === "denied");
    }
    update({ enabled: on });
  };

  const preview = async (sound: AdhanSound) => {
    if (previewing === sound) {
      stopAdhan();
      setPreviewing(null);
      return;
    }
    setPreviewing(sound);
    try {
      await playAdhan(sound);
    } catch {
      setPreviewing(null);
    }
    if (sound === "tone" || sound === "silent") window.setTimeout(() => setPreviewing(null), 1200);
  };

  const close = (next: boolean) => {
    if (!next) {
      stopAdhan();
      setPreviewing(null);
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("adhan.settingsTitle")}</DialogTitle>
          <DialogDescription>{t("adhan.settingsNote")}</DialogDescription>
        </DialogHeader>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-border p-3">
          <span className="text-sm font-semibold text-foreground">{t("adhan.enable")}</span>
          <Switch checked={settings.enabled} onCheckedChange={toggleEnabled} />
        </label>
        {permissionDenied && <p className="text-xs text-destructive">{t("adhan.permissionDenied")}</p>}

        <fieldset disabled={!settings.enabled} className="space-y-5 disabled:opacity-50">
          <div>
            <legend className="mb-2 text-sm font-semibold text-foreground">{t("adhan.prayers")}</legend>
            <div className="divide-y divide-border rounded-xl border border-border">
              {PRAYER_PERIODS.map((p) => (
                <label key={p} className="flex items-center justify-between px-3 py-2.5">
                  <span className={`text-sm ${isArabic ? "font-arabic text-base" : ""}`}>{isArabic ? PRAYER_ARABIC[p] : p}</span>
                  <Switch
                    checked={settings.prayers[p]}
                    onCheckedChange={(on) => update({ prayers: { ...settings.prayers, [p]: on } })}
                  />
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-foreground">{t("adhan.sound")}</p>
            <div className="space-y-1.5" role="radiogroup" aria-label={t("adhan.sound")}>
              {SOUNDS.map((sound) => {
                const selected = settings.sound === sound;
                return (
                  <div
                    key={sound}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${selected ? "border-primary bg-teal-tint" : "border-border"}`}
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => update({ sound })}
                      className="flex flex-1 items-center gap-2.5 text-start text-sm"
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${selected ? "border-primary" : "border-muted-foreground/50"}`}
                        aria-hidden
                      >
                        {selected && <span className="h-2 w-2 rounded-full bg-primary" />}
                      </span>
                      {t(`adhan.sounds.${sound}`)}
                    </button>
                    {sound !== "silent" && (
                      <button
                        type="button"
                        onClick={() => preview(sound)}
                        className="rounded-full p-1.5 text-primary hover:bg-background"
                        aria-label={`${t("adhan.preview")}: ${t(`adhan.sounds.${sound}`)}`}
                      >
                        {previewing === sound ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-foreground">{t("adhan.reminder")}</p>
            <div className="grid grid-cols-4 gap-1.5">
              {REMINDERS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => update({ reminderMinutes: m })}
                  aria-pressed={settings.reminderMinutes === m}
                  className={`rounded-xl border px-2 py-2 text-sm font-medium tabular-nums ${
                    settings.reminderMinutes === m ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                  }`}
                >
                  {m === 0 ? t("adhan.off") : t("adhan.minutesShort", { count: m })}
                </button>
              ))}
            </div>
          </div>
        </fieldset>
      </DialogContent>
    </Dialog>
  );
};

export default AdhanSettingsDialog;
