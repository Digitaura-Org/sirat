import { FormEvent, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface SettingsState {
  brandName: string;
  brandTagline: string;
  hero: {
    badge: string;
    title: string;
    titleHighlight: string;
    arabicVerse: string;
    subtitle: string;
  };
  footer: {
    description: string;
    arabicVerse: string;
  };
}

const defaultSettings: SettingsState = {
  brandName: "Sirat",
  brandTagline: "Path of Knowledge",
  hero: {
    badge: "",
    title: "",
    titleHighlight: "",
    arabicVerse: "",
    subtitle: "",
  },
  footer: {
    description: "",
    arabicVerse: "",
  },
};

const AdminSettings = () => {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .getSettings()
      .then((data) => setSettings({ ...defaultSettings, ...(data as SettingsState) }))
      .catch(() => toast.error(t("admin.settingsLoadFailed")))
      .finally(() => setLoading(false));
  }, [t]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateSettings(settings as unknown as Record<string, unknown>);
      setSettings({ ...defaultSettings, ...(updated as SettingsState) });
      toast.success(t("admin.settingsSaved"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("admin.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-muted-foreground">{t("admin.loading")}</p>;

  const heroFields = [
    ["badge", t("admin.badge")],
    ["title", t("admin.titleField")],
    ["titleHighlight", t("admin.titleHighlight")],
    ["arabicVerse", t("admin.arabicVerse")],
    ["subtitle", t("admin.subtitleField")],
  ] as const;

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-bold text-foreground mb-2">{t("admin.settings")}</h1>
      <p className="text-muted-foreground mb-8">{t("admin.settingsSubtitle")}</p>

      <form onSubmit={onSubmit} className="space-y-8">
        <section className="islamic-card p-5 space-y-4">
          <h2 className="font-display font-bold text-lg">{t("admin.brand")}</h2>
          <div className="space-y-2">
            <Label>{t("admin.brandName")}</Label>
            <Input
              value={settings.brandName}
              onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>{t("admin.tagline")}</Label>
            <Input
              value={settings.brandTagline}
              onChange={(e) => setSettings({ ...settings, brandTagline: e.target.value })}
            />
          </div>
        </section>

        <section className="islamic-card p-5 space-y-4">
          <h2 className="font-display font-bold text-lg">{t("admin.hero")}</h2>
          {heroFields.map(([key, label]) => (
            <div key={key} className="space-y-2">
              <Label>{label}</Label>
              {key === "subtitle" || key === "arabicVerse" ? (
                <Textarea
                  dir={key === "arabicVerse" ? "rtl" : undefined}
                  value={settings.hero[key]}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, [key]: e.target.value },
                    })
                  }
                  rows={key === "subtitle" ? 3 : 2}
                />
              ) : (
                <Input
                  value={settings.hero[key]}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, [key]: e.target.value },
                    })
                  }
                />
              )}
            </div>
          ))}
        </section>

        <section className="islamic-card p-5 space-y-4">
          <h2 className="font-display font-bold text-lg">{t("admin.footer")}</h2>
          <div className="space-y-2">
            <Label>{t("admin.description")}</Label>
            <Textarea
              value={settings.footer.description}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  footer: { ...settings.footer, description: e.target.value },
                })
              }
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label>{t("admin.arabicVerse")}</Label>
            <Input
              dir="rtl"
              value={settings.footer.arabicVerse}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  footer: { ...settings.footer, arabicVerse: e.target.value },
                })
              }
            />
          </div>
        </section>

        <Button type="submit" disabled={saving}>
          {saving ? t("admin.saving") : t("admin.saveSettings")}
        </Button>
      </form>
    </div>
  );
};

export default AdminSettings;
