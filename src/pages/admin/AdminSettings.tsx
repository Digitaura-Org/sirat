import { FormEvent, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  DEFAULT_MODULE_IMAGES,
  HOME_MODULE_KEYS,
  HOME_MODULE_NAV_KEYS,
  type HomeModuleKey,
  resolveModuleImage,
} from "@/lib/homeModules";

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
  moduleImages: Partial<Record<HomeModuleKey, string>>;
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
  moduleImages: {},
};

const AdminSettings = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<HomeModuleKey | null>(null);

  useEffect(() => {
    api
      .getSettings()
      .then((data) =>
        setSettings({
          ...defaultSettings,
          ...(data as unknown as Partial<SettingsState>),
          moduleImages: {
            ...defaultSettings.moduleImages,
            ...((data as unknown as Partial<SettingsState>).moduleImages || {}),
          },
        })
      )
      .catch(() => toast.error(t("admin.settingsLoadFailed")))
      .finally(() => setLoading(false));
  }, [t]);

  const setModuleImage = (key: HomeModuleKey, url: string) => {
    setSettings((prev) => ({
      ...prev,
      moduleImages: { ...prev.moduleImages, [key]: url },
    }));
  };

  const onUpload = async (key: HomeModuleKey, file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("admin.moduleImageInvalid"));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error(t("admin.moduleImageTooLarge"));
      return;
    }

    setUploadingKey(key);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("read failed"));
        reader.readAsDataURL(file);
      });
      const { url } = await api.uploadModuleImage(key, dataUrl);
      setModuleImage(key, url);
      toast.success(t("admin.moduleImageUploaded"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("admin.saveFailed"));
    } finally {
      setUploadingKey(null);
    }
  };

  const onResetModule = (key: HomeModuleKey) => {
    setSettings((prev) => {
      const next = { ...prev.moduleImages };
      delete next[key];
      return { ...prev, moduleImages: next };
    });
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateSettings(settings as unknown as Record<string, unknown>);
      setSettings({
        ...defaultSettings,
        ...(updated as unknown as Partial<SettingsState>),
        moduleImages: {
          ...defaultSettings.moduleImages,
          ...((updated as unknown as Partial<SettingsState>).moduleImages || {}),
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["settings"] });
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
    <div className="max-w-3xl">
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
          <div>
            <h2 className="font-display font-bold text-lg">{t("admin.moduleImages")}</h2>
            <p className="text-sm text-muted-foreground mt-1">{t("admin.moduleImagesHint")}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {HOME_MODULE_KEYS.map((key) => {
              const preview = resolveModuleImage(key, settings.moduleImages);
              const custom = settings.moduleImages[key] || "";
              const label = t(`nav.${HOME_MODULE_NAV_KEYS[key]}`);
              return (
                <div key={key} className="rounded-xl border border-border p-3 space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={preview}
                      alt=""
                      className="h-16 w-20 rounded-lg object-cover bg-muted shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">{label}</p>
                      <p className="text-[11px] text-muted-foreground font-mono truncate">
                        {custom || DEFAULT_MODULE_IMAGES[key]}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">{t("admin.moduleImageUrl")}</Label>
                    <Input
                      value={custom}
                      placeholder={DEFAULT_MODULE_IMAGES[key]}
                      onChange={(e) => setModuleImage(key, e.target.value)}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="secondary" size="sm" asChild disabled={uploadingKey === key}>
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="sr-only"
                          disabled={uploadingKey === key}
                          onChange={(e) => {
                            void onUpload(key, e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                        {uploadingKey === key ? t("admin.uploading") : t("admin.uploadImage")}
                      </label>
                    </Button>
                    {custom ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onResetModule(key)}
                      >
                        {t("admin.resetDefault")}
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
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
