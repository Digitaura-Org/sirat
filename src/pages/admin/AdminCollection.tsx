import type { TFunction } from "i18next";
import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Calendar,
  Eye,
  Languages,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Star,
  Target,
  Trash2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { api, CollectionName } from "@/lib/api";
import { asString, asStringArray, pickLocalized } from "@/lib/adminLocale";
import { getCollectionConfig, FieldConfig } from "./adminConfig";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

type Item = Record<string, unknown> & { id: string };

interface ForumAnswerForm {
  id: string;
  body: string;
  bodyAr: string;
  author: string;
  authorAr: string;
  date: string;
  upvotes: number;
}

function emptyAnswer(): ForumAnswerForm {
  return {
    id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    body: "",
    bodyAr: "",
    author: "",
    authorAr: "",
    date: new Date().toISOString().split("T")[0],
    upvotes: 0,
  };
}

function emptyForm(fields: FieldConfig[]): Record<string, unknown> {
  const form: Record<string, unknown> = {};
  for (const f of fields) {
    if (f.type === "number") form[f.key] = 0;
    else if (f.type === "checkbox") form[f.key] = false;
    else if (f.type === "tags") form[f.key] = "";
    else if (f.type === "json") form[f.key] = "[]";
    else if (f.type === "answers") form[f.key] = [] as ForumAnswerForm[];
    else form[f.key] = "";
  }
  return form;
}

function normalizeAnswers(val: unknown): ForumAnswerForm[] {
  if (!Array.isArray(val)) return [];
  return val.map((a, i) => {
    const row = (a || {}) as Record<string, unknown>;
    return {
      id: String(row.id || `a-${i}-${Date.now()}`),
      body: String(row.body || ""),
      bodyAr: String(row.bodyAr || ""),
      author: String(row.author || ""),
      authorAr: String(row.authorAr || ""),
      date: String(row.date || ""),
      upvotes: Number(row.upvotes) || 0,
    };
  });
}

function toFormValues(item: Item, fields: FieldConfig[]): Record<string, unknown> {
  const form = emptyForm(fields);
  for (const f of fields) {
    const val = item[f.key];
    if (f.type === "tags" && Array.isArray(val)) form[f.key] = val.join(", ");
    else if (f.type === "json") form[f.key] = JSON.stringify(val ?? [], null, 2);
    else if (f.type === "answers") form[f.key] = normalizeAnswers(val);
    else if (val !== undefined) form[f.key] = val;
  }
  return form;
}

function fromFormValues(
  form: Record<string, unknown>,
  fields: FieldConfig[],
): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const f of fields) {
    const val = form[f.key];
    if (f.type === "number") data[f.key] = Number(val) || 0;
    else if (f.type === "checkbox") data[f.key] = Boolean(val);
    else if (f.type === "tags") {
      data[f.key] = String(val || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (f.type === "json") {
      try {
        data[f.key] = JSON.parse(String(val || "[]"));
      } catch {
        data[f.key] = [];
      }
    } else if (f.type === "answers") {
      data[f.key] = normalizeAnswers(val).filter((a) => a.body.trim() || a.bodyAr.trim());
    } else data[f.key] = val;
  }
  return data;
}

function fieldLabel(field: FieldConfig, t: TFunction) {
  return t(`admin.fields.${field.key}`, { defaultValue: field.label });
}

const AdminCollection = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const { collection } = useParams<{ collection: string }>();
  const config = getCollectionConfig(collection || "");
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");

  const fields = config?.fields ?? [];

  const load = async () => {
    if (!config) return;
    setLoading(true);
    try {
      const data = await api.list<Item>(config.name);
      setItems(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("admin.loadFailed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setQuery("");
    load();
  }, [collection]);

  useEffect(() => {
    if (config) setForm(emptyForm(config.fields));
  }, [config]);

  const title = useMemo(
    () =>
      config
        ? t(`admin.collections.${config.name}.label`, { defaultValue: config.label })
        : t("admin.unknownCollection"),
    [config, t],
  );

  const description = config
    ? t(`admin.collections.${config.name}.description`, { defaultValue: config.description })
    : "";

  const filteredItems = useMemo(() => {
    if (!config) return [];
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const titleText = pickLocalized(
        item,
        config.list.title.en,
        config.list.title.ar,
        isArabic,
      ).toLowerCase();
      const subtitle = config.list.subtitle
        ? pickLocalized(item, config.list.subtitle.en, config.list.subtitle.ar, isArabic).toLowerCase()
        : "";
      const desc = config.list.description
        ? pickLocalized(
            item,
            config.list.description.en,
            config.list.description.ar,
            isArabic,
          ).toLowerCase()
        : "";
      const badge = config.list.badge
        ? pickLocalized(item, config.list.badge.en, config.list.badge.ar, isArabic).toLowerCase()
        : "";
      const id = String(item.id).toLowerCase();
      return (
        titleText.includes(q) ||
        subtitle.includes(q) ||
        desc.includes(q) ||
        badge.includes(q) ||
        id.includes(q)
      );
    });
  }, [items, query, config, isArabic]);

  const groupedFields = useMemo(() => {
    const en = fields.filter((f) => (f.group || "en") === "en");
    const ar = fields.filter((f) => f.group === "ar");
    const meta = fields.filter((f) => f.group === "meta");
    return { en, ar, meta };
  }, [fields]);

  if (!config) {
    return <p className="text-muted-foreground">{t("admin.unknownCollection")}</p>;
  }

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm(fields));
    setOpen(true);
  };

  const openEdit = (item: Item) => {
    setEditing(item);
    setForm(toFormValues(item, fields));
    setOpen(true);
  };

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = fromFormValues(form, fields);
      if (editing) {
        await api.update(config.name as CollectionName, editing.id, payload);
        toast.success(t("admin.updated"));
      } else {
        await api.create(config.name as CollectionName, payload);
        toast.success(t("admin.created"));
      }
      setOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("admin.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (item: Item) => {
    if (!confirm(t("admin.deleteConfirm"))) return;
    try {
      await api.remove(config.name as CollectionName, item.id);
      toast.success(t("admin.deleted"));
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("admin.deleteFailed"));
    }
  };

  const answers = normalizeAnswers(form.answers);

  const updateAnswer = (index: number, patch: Partial<ForumAnswerForm>) => {
    const next = answers.map((a, i) => (i === index ? { ...a, ...patch } : a));
    setForm({ ...form, answers: next });
  };

  const addAnswer = () => {
    setForm({ ...form, answers: [...answers, emptyAnswer()] });
  };

  const removeAnswer = (index: number) => {
    setForm({ ...form, answers: answers.filter((_, i) => i !== index) });
  };

  const renderField = (field: FieldConfig) => {
    if (field.type === "answers") {
      return (
        <div key={field.key} className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Label>{t("admin.answers")}</Label>
            <Button type="button" size="sm" variant="outline" onClick={addAnswer}>
              <Plus className="w-3.5 h-3.5 me-1" /> {t("admin.addAnswer")}
            </Button>
          </div>

          {answers.length === 0 ? (
            <p className="text-sm text-muted-foreground rounded-lg border border-dashed border-border p-4 text-center">
              {t("admin.noAnswers")}
            </p>
          ) : (
            <div className="space-y-3">
              {answers.map((answer, index) => (
                <div
                  key={answer.id}
                  className="rounded-xl border border-border bg-muted/30 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {t("admin.answers")} #{index + 1}
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => removeAnswer(index)}
                    >
                      <Trash2 className="w-3.5 h-3.5 me-1" />
                      {t("admin.removeAnswer")}
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label>{t("admin.answerBodyEn")}</Label>
                    <Textarea
                      value={answer.body}
                      onChange={(e) => updateAnswer(index, { body: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("admin.answerBodyAr")}</Label>
                    <Textarea
                      dir="rtl"
                      value={answer.bodyAr}
                      onChange={(e) => updateAnswer(index, { bodyAr: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>{t("admin.answerAuthorEn")}</Label>
                      <Input
                        value={answer.author}
                        onChange={(e) => updateAnswer(index, { author: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{t("admin.answerAuthorAr")}</Label>
                      <Input
                        dir="rtl"
                        value={answer.authorAr}
                        onChange={(e) => updateAnswer(index, { authorAr: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{t("admin.answerDate")}</Label>
                      <Input
                        value={answer.date}
                        onChange={(e) => updateAnswer(index, { date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{t("admin.answerUpvotes")}</Label>
                      <Input
                        type="number"
                        value={answer.upvotes}
                        onChange={(e) =>
                          updateAnswer(index, {
                            upvotes: Number(e.target.valueAsNumber) || 0,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <div key={field.key} className="space-y-2">
        <Label htmlFor={field.key}>{fieldLabel(field, t)}</Label>
        {field.type === "textarea" || field.type === "json" ? (
          <Textarea
            id={field.key}
            dir={field.dir}
            value={String(form[field.key] ?? "")}
            onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
            required={field.required}
            rows={field.type === "json" ? 6 : 3}
            className={field.type === "json" ? "font-mono text-xs" : undefined}
          />
        ) : field.type === "select" ? (
          <Select
            value={String(form[field.key] ?? "")}
            onValueChange={(v) => setForm({ ...form, [field.key]: v })}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("admin.select")} />
            </SelectTrigger>
            <SelectContent>
              {(field.options || []).map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : field.type === "checkbox" ? (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(form[field.key])}
              onChange={(e) => setForm({ ...form, [field.key]: e.target.checked })}
            />
            {t("admin.featured")}
          </label>
        ) : (
          <Input
            id={field.key}
            type={field.type === "number" ? "number" : "text"}
            dir={field.dir}
            value={String(form[field.key] ?? "")}
            onChange={(e) =>
              setForm({
                ...form,
                [field.key]:
                  field.type === "number" ? e.target.valueAsNumber : e.target.value,
              })
            }
            required={field.required}
          />
        )}
      </div>
    );
  };

  const renderMetaChips = (item: Item) => {
    const chips: { key: string; label: string; icon?: ReactNode }[] = [];
    for (const key of config.list.metaKeys || []) {
      const val = item[key];
      if (key === "answers" && Array.isArray(val)) {
        chips.push({
          key,
          label: t("admin.answersCount", { count: val.length }),
          icon: <MessageCircle className="h-3 w-3" />,
        });
      } else if (key === "tags") {
        const tags = asStringArray(val);
        if (tags.length) chips.push({ key, label: tags.slice(0, 3).join(" · ") });
      } else if (key === "contributions") {
        const tags = asStringArray(val);
        if (tags.length) chips.push({ key, label: tags.slice(0, 2).join(" · ") });
      } else if (key === "featured" && val) {
        chips.push({
          key,
          label: t("admin.featured"),
          icon: <Star className="h-3 w-3" />,
        });
      } else if (key === "defaultTarget" && val != null && val !== "") {
        chips.push({
          key,
          label: `${t("admin.target")}: ${val}`,
          icon: <Target className="h-3 w-3" />,
        });
      } else if (key === "repeat" && val != null && val !== "") {
        chips.push({ key, label: `×${val}` });
      } else if (key === "month" || key === "day") {
        continue;
      } else if (key === "date" && asString(val)) {
        chips.push({
          key,
          label: asString(val),
          icon: <Calendar className="h-3 w-3" />,
        });
      } else if (key === "views" && asString(val)) {
        chips.push({
          key,
          label: asString(val),
          icon: <Eye className="h-3 w-3" />,
        });
      } else if (key === "upvotes" && val != null) {
        chips.push({ key, label: `${val} ↑` });
      } else if (asString(val)) {
        chips.push({ key, label: asString(val) });
      }
    }

    if (config.name === "islamicEvents") {
      const month = item.month;
      const day = item.day;
      if (month != null && day != null) {
        chips.unshift({
          key: "hijri",
          label: t("admin.hijriDate", { month, day }),
          icon: <Calendar className="h-3 w-3" />,
        });
      }
    }

    return chips;
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h1 className="font-display text-3xl font-bold text-foreground">{title}</h1>
            <Badge variant="secondary" className="gap-1 font-normal">
              <Languages className="h-3 w-3" />
              {isArabic ? t("admin.showingArabic") : t("admin.showingEnglish")}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Button onClick={openCreate} className="shrink-0">
          <Plus className="me-2 h-4 w-4" /> {t("admin.addNew")}
        </Button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("admin.searchItems")}
            className="ps-9"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {t("admin.itemsCount", { count: filteredItems.length, total: items.length })}
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-border bg-muted/40" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="islamic-card rounded-xl border border-dashed border-border p-10 text-center">
          <p className="text-muted-foreground">
            {items.length === 0 ? t("admin.noItems") : t("admin.noSearchResults")}
          </p>
          {items.length === 0 && (
            <Button className="mt-4" variant="outline" onClick={openCreate}>
              <Plus className="me-2 h-4 w-4" /> {t("admin.addNew")}
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredItems.map((item) => {
            const itemTitle = pickLocalized(
              item,
              config.list.title.en,
              config.list.title.ar,
              isArabic,
            ) || item.id;
            const subtitle = config.list.subtitle
              ? pickLocalized(
                  item,
                  config.list.subtitle.en,
                  config.list.subtitle.ar,
                  isArabic,
                )
              : "";
            const desc = config.list.description
              ? pickLocalized(
                  item,
                  config.list.description.en,
                  config.list.description.ar,
                  isArabic,
                )
              : "";
            const badge = config.list.badge
              ? pickLocalized(item, config.list.badge.en, config.list.badge.ar, isArabic)
              : "";
            const image = config.list.imageKey
              ? asString(item[config.list.imageKey])
              : "";
            const titleIsArabic =
              isArabic &&
              !!config.list.title.ar &&
              !!pickLocalized(item, config.list.title.en, config.list.title.ar, true) &&
              pickLocalized(item, config.list.title.en, config.list.title.ar, true) !==
                asString(item[config.list.title.en]);
            const chips = renderMetaChips(item);

            return (
              <article
                key={item.id}
                className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-colors hover:border-primary/30"
              >
                <div className="flex flex-col sm:flex-row">
                  {image ? (
                    <div className="relative h-36 w-full shrink-0 overflow-hidden bg-muted sm:h-auto sm:w-40">
                      <img
                        src={image}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                      {item.featured ? (
                        <span className="absolute start-2 top-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">
                          {t("admin.featured")}
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="flex min-w-0 flex-1 items-start gap-3 p-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {badge ? (
                          <Badge variant="secondary" className="font-medium">
                            {badge}
                          </Badge>
                        ) : null}
                        <span className="text-[10px] text-muted-foreground/80">
                          ID: {item.id}
                        </span>
                      </div>

                      <h2
                        className={`font-display text-base font-bold leading-snug text-foreground sm:text-lg ${
                          titleIsArabic || (isArabic && config.name === "adhkar")
                            ? "font-arabic"
                            : ""
                        }`}
                        dir={
                          titleIsArabic ||
                          (isArabic && (config.name === "adhkar" || config.name === "tasbihPresets"))
                            ? "rtl"
                            : undefined
                        }
                        lang={
                          titleIsArabic ||
                          (isArabic && (config.name === "adhkar" || config.name === "tasbihPresets"))
                            ? "ar"
                            : undefined
                        }
                      >
                        {itemTitle}
                      </h2>

                      {subtitle ? (
                        <p
                          className="text-sm font-medium text-accent"
                          dir={isArabic && /[\u0600-\u06FF]/.test(subtitle) ? "rtl" : undefined}
                        >
                          {subtitle}
                        </p>
                      ) : null}

                      {desc ? (
                        <p
                          className="line-clamp-2 text-sm leading-relaxed text-muted-foreground"
                          dir={isArabic && /[\u0600-\u06FF]/.test(desc) ? "rtl" : undefined}
                          lang={isArabic && /[\u0600-\u06FF]/.test(desc) ? "ar" : undefined}
                        >
                          {desc}
                        </p>
                      ) : null}

                      {chips.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {chips.map((chip) => (
                            <span
                              key={chip.key}
                              className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] text-muted-foreground"
                            >
                              {chip.icon}
                              {chip.label}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 gap-1.5">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9"
                        onClick={() => openEdit(item)}
                        aria-label={t("admin.edit")}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-destructive hover:text-destructive"
                        onClick={() => onDelete(item)}
                        aria-label={t("admin.delete")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? t("admin.edit") : t("admin.create")} {title}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={onSave} className="space-y-6">
            {groupedFields.en.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center gap-2 border-b border-border pb-2">
                  <Badge variant="outline">EN</Badge>
                  <p className="text-sm font-semibold text-foreground">{t("admin.englishFields")}</p>
                </div>
                {groupedFields.en.map(renderField)}
              </section>
            )}

            {groupedFields.ar.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center gap-2 border-b border-border pb-2">
                  <Badge variant="outline">AR</Badge>
                  <p className="text-sm font-semibold text-foreground">{t("admin.arabicFields")}</p>
                </div>
                {groupedFields.ar.map(renderField)}
              </section>
            )}

            {groupedFields.meta.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center gap-2 border-b border-border pb-2">
                  <p className="text-sm font-semibold text-foreground">{t("admin.otherFields")}</p>
                </div>
                {groupedFields.meta.map(renderField)}
              </section>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                {t("admin.cancel")}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? t("admin.saving") : t("admin.save")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminCollection;
