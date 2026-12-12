import { useEffect, useMemo, useState } from "react";
import { Lock, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";

/** A private study note. Kept only in this browser's localStorage. */
interface Note {
  id: string;
  title: string;
  body: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

const CATEGORY_IDS = ["fiqh", "aqeedah", "tafsir", "hadith", "seerah", "general"] as const;
const NOTES_KEY = "sirat-notes";
// Left behind by the old local-only "forum" page; imported once.
const LEGACY_POSTS_KEY = "forum-custom-posts";
const LEGACY_ANSWERS_KEY = "forum-extra-answers";

interface LegacyAnswer {
  body: string;
  date?: string;
}
interface LegacyPost {
  id: string;
  title: string;
  body: string;
  category?: string;
  date?: string;
  answers?: LegacyAnswer[];
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function migrateLegacy(sampleTitles: Record<string, string>): Note[] {
  const posts = readJson<LegacyPost[]>(LEGACY_POSTS_KEY, []);
  const extra = readJson<Record<string, LegacyAnswer[]>>(LEGACY_ANSWERS_KEY, {});
  const list = Array.isArray(posts) ? posts : [];
  const notes: Note[] = [];
  const withAnswers = (body: string, answers: LegacyAnswer[] = []) =>
    [body, ...answers.map((a) => a.body)].filter(Boolean).join("\n\n— ");

  for (const p of list) {
    const at = p.date ? new Date(p.date).toISOString() : new Date().toISOString();
    notes.push({
      id: p.id,
      title: p.title,
      body: withAnswers(p.body, [...(p.answers || []), ...(extra[p.id] || [])]),
      category: p.category || "general",
      createdAt: at,
      updatedAt: at,
    });
  }
  // Answers the visitor wrote under the sample questions.
  for (const [postId, answers] of Object.entries(extra)) {
    if (list.some((p) => p.id === postId) || !Array.isArray(answers) || !answers.length) continue;
    const at = new Date().toISOString();
    notes.push({
      id: `legacy-${postId}`,
      title: sampleTitles[postId] || "Note",
      body: answers.map((a) => a.body).join("\n\n"),
      category: "general",
      createdAt: at,
      updatedAt: at,
    });
  }
  return notes;
}

const emptyDraft = { title: "", body: "", category: "general" };

const NotesPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const [notes, setNotes] = useState<Note[]>(() => readJson<Note[]>(NOTES_KEY, []));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [formOpen, setFormOpen] = useState(false);

  // One-time import of anything written on the old forum page.
  useEffect(() => {
    if (localStorage.getItem(NOTES_KEY) !== null) return;
    const samples = t("forumPage.samplePosts", { returnObjects: true, lng: "en" });
    const titles: Record<string, string> = {};
    if (Array.isArray(samples)) for (const s of samples as LegacyPost[]) titles[s.id] = s.title;
    const imported = migrateLegacy(titles);
    setNotes(imported);
    localStorage.setItem(NOTES_KEY, JSON.stringify(imported));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = (next: Note[]) => {
    setNotes(next);
    localStorage.setItem(NOTES_KEY, JSON.stringify(next));
  };

  const categoryLabel = (id: string) => t(`forumPage.categories.${id}`, { defaultValue: id });

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes
      .filter((n) => category === "all" || n.category === category)
      .filter((n) => !q || `${n.title} ${n.body}`.toLowerCase().includes(q))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [notes, query, category]);

  const openNew = () => {
    setEditingId(null);
    setDraft(emptyDraft);
    setFormOpen(true);
  };

  const openEdit = (n: Note) => {
    setEditingId(n.id);
    setDraft({ title: n.title, body: n.body, category: n.category });
    setFormOpen(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = draft.title.trim();
    const body = draft.body.trim();
    if (!title && !body) return;
    const now = new Date().toISOString();
    if (editingId) {
      save(notes.map((n) => (n.id === editingId ? { ...n, ...draft, title, body, updatedAt: now } : n)));
    } else {
      save([{ id: `n-${Date.now()}`, title, body, category: draft.category, createdAt: now, updatedAt: now }, ...notes]);
    }
    setFormOpen(false);
    setEditingId(null);
    setDraft(emptyDraft);
  };

  const remove = (id: string) => {
    if (!window.confirm(t("notes.confirmDelete"))) return;
    save(notes.filter((n) => n.id !== id));
  };

  const dateFmt = new Intl.DateTimeFormat(isArabic ? "ar" : "en", { dateStyle: "medium" });

  return (
    <Layout>
      <section className="py-10 islamic-pattern min-h-screen">
        <div className="container mx-auto max-w-3xl px-4">
          <IslamicHeader title={t("notes.title")} subtitle={t("notes.subtitle")} arabicText="وَقُل رَّبِّ زِدْنِي عِلْمًا" className="mb-6" />

          <p className="mb-6 flex items-start gap-2 rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {t("notes.privacy")}
          </p>

          <div className="mb-4 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("notes.search")}
                aria-label={t("notes.search")}
                className="w-full rounded-lg border border-input bg-background py-2 pe-3 ps-9 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label={t("notes.category")}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="all">{t("forumPage.allCategories")}</option>
              {CATEGORY_IDS.map((id) => (
                <option key={id} value={id}>
                  {categoryLabel(id)}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={openNew}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              {t("notes.new")}
            </button>
          </div>

          {formOpen && (
            <form onSubmit={submit} className="mb-6 space-y-3 rounded-xl border border-border bg-card p-4">
              <input
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder={t("notes.titlePlaceholder")}
                aria-label={t("notes.titlePlaceholder")}
                autoFocus
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <textarea
                value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                placeholder={t("notes.bodyPlaceholder")}
                aria-label={t("notes.bodyPlaceholder")}
                rows={6}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  aria-label={t("notes.category")}
                  className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
                >
                  {CATEGORY_IDS.map((id) => (
                    <option key={id} value={id}>
                      {categoryLabel(id)}
                    </option>
                  ))}
                </select>
                <span className="flex-1" />
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  {t("notes.cancel")}
                </button>
                <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
                  {t("notes.save")}
                </button>
              </div>
            </form>
          )}

          {visible.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              {notes.length === 0 ? t("notes.empty") : t("notes.noMatches")}
            </p>
          ) : (
            <ul className="space-y-3">
              {visible.map((n) => (
                <li key={n.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="mb-1 flex items-start justify-between gap-3">
                    <h2 className="font-display text-lg font-bold text-foreground" dir="auto">
                      {n.title || t("notes.untitled")}
                    </h2>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(n)}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        aria-label={t("notes.edit")}
                        title={t("notes.edit")}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(n.id)}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label={t("notes.delete")}
                        title={t("notes.delete")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mb-3 text-xs text-muted-foreground">
                    {categoryLabel(n.category)} · {dateFmt.format(new Date(n.updatedAt))}
                  </p>
                  {n.body && (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90" dir="auto">
                      {n.body}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default NotesPage;
