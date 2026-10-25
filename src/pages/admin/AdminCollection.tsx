import { FormEvent, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { api, CollectionName } from "@/lib/api";
import { getCollectionConfig, FieldConfig } from "./adminConfig";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  fields: FieldConfig[]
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

const AdminCollection = () => {
  const { t } = useTranslation();
  const { collection } = useParams<{ collection: string }>();
  const config = getCollectionConfig(collection || "");
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);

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
    [config, t]
  );

  const description = config
    ? t(`admin.collections.${config.name}.description`, { defaultValue: config.description })
    : "";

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

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">{title}</h1>
          <p className="text-muted-foreground text-sm mt-1">{description}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 me-2" /> {t("admin.addNew")}
        </Button>
      </div>

      {loading ? (
        <p className="text-muted-foreground">{t("admin.loading")}</p>
      ) : items.length === 0 ? (
        <div className="islamic-card p-8 text-center text-muted-foreground">{t("admin.noItems")}</div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const answerCount = Array.isArray(item.answers) ? item.answers.length : 0;
            return (
              <div
                key={item.id}
                className="islamic-card p-4 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-foreground truncate">
                    {String(item[config.titleKey] || item.id)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 truncate">
                    {item.category ? `${t("admin.category")}: ${String(item.category)} · ` : ""}
                    {config.name === "forumPosts"
                      ? t("admin.answersCount", { count: answerCount })
                      : `ID: ${item.id}`}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="outline" size="icon" onClick={() => openEdit(item)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(item)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? t("admin.edit") : t("admin.create")} {title}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={onSave} className="space-y-4">
            {fields.map((field) => {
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
                                  onChange={(e) =>
                                    updateAnswer(index, { authorAr: e.target.value })
                                  }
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
                  <Label htmlFor={field.key}>{field.label}</Label>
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
            })}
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
