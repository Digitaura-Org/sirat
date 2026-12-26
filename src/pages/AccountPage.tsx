import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Cloud, CloudOff, Loader2, LogOut, RefreshCw, Trash2 } from "lucide-react";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { deleteAccount, register, signIn, signOut, syncNow, useSync } from "@/lib/sync";

/** Optional sign-in so bookmarks, progress and plans follow the user between devices. */
const AccountPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const { user, status, error, lastSync } = useSync();
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      if (mode === "register") await register(email, password, name);
      else await signIn(email, password);
      setPassword("");
    } catch (err) {
      setFormError((err as Error).message || t("account.genericError"));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(t("account.confirmDelete"))) return;
    setBusy(true);
    try {
      await deleteAccount();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const input =
    "h-11 w-full rounded-xl border border-input bg-card px-3 text-sm outline-none transition-shadow focus:ring-2 focus:ring-ring/40";
  const when = lastSync
    ? new Intl.DateTimeFormat(isArabic ? "ar" : "en", { dateStyle: "medium", timeStyle: "short" }).format(lastSync)
    : null;

  return (
    <Layout>
      <section className="container mx-auto max-w-lg px-4 py-5 md:py-10">
        <IslamicHeader title={t("account.title")} subtitle={t("account.subtitle")} className="mb-5" />

        {user ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-tint text-lg font-semibold text-primary">
                  {(user.displayName || user.email).slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  {user.displayName && <p className="font-semibold text-foreground">{user.displayName}</p>}
                  <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-muted px-3 py-2.5 text-sm" aria-live="polite">
                <span className="flex items-center gap-2 text-foreground">
                  {status === "error" ? (
                    <CloudOff className="h-4 w-4 text-destructive" />
                  ) : status === "syncing" ? (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  ) : (
                    <Cloud className="h-4 w-4 text-primary" />
                  )}
                  {status === "syncing"
                    ? t("account.syncing")
                    : status === "error"
                      ? t("account.syncFailed")
                      : when
                        ? t("account.lastSynced", { when })
                        : t("account.notSyncedYet")}
                </span>
                <button
                  type="button"
                  onClick={() => syncNow()}
                  disabled={status === "syncing"}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-primary hover:bg-teal-tint disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> {t("account.syncNow")}
                </button>
              </div>
              {status === "error" && error && <p className="mt-2 text-xs text-destructive">{error}</p>}
              <p className="mt-3 text-xs text-muted-foreground">{t("account.whatSyncs")}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
              >
                <LogOut className="h-4 w-4" /> {t("account.signOut")}
              </button>
              <button
                type="button"
                onClick={remove}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:text-destructive disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" /> {t("account.delete")}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">{t("account.signOutNote")}</p>
            {formError && <p className="text-sm text-destructive">{formError}</p>}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-5">
            <div role="tablist" className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
              {(["signin", "register"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => {
                    setMode(m);
                    setFormError(null);
                  }}
                  className={`rounded-lg py-2 text-sm font-medium ${mode === m ? "bg-card text-foreground" : "text-muted-foreground"}`}
                >
                  {m === "signin" ? t("account.signIn") : t("account.createAccount")}
                </button>
              ))}
            </div>
            <form onSubmit={submit} className="space-y-3">
              {mode === "register" && (
                <label className="block text-sm font-medium text-foreground">
                  {t("account.name")} <span className="font-normal text-muted-foreground">({t("account.optional")})</span>
                  <input className={`${input} mt-1`} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={120} />
                </label>
              )}
              <label className="block text-sm font-medium text-foreground">
                {t("account.email")}
                <input
                  className={`${input} mt-1`}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  dir="ltr"
                />
              </label>
              <label className="block text-sm font-medium text-foreground">
                {t("account.password")}
                <input
                  className={`${input} mt-1`}
                  type="password"
                  required
                  minLength={mode === "register" ? 8 : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                  dir="ltr"
                />
                {mode === "register" && <span className="mt-1 block text-xs font-normal text-muted-foreground">{t("account.passwordHint")}</span>}
              </label>
              {formError && <p className="text-sm text-destructive" role="alert">{formError}</p>}
              <button
                type="submit"
                disabled={busy}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === "signin" ? t("account.signIn") : t("account.createAccount")}
              </button>
            </form>
            <p className="mt-4 text-xs text-muted-foreground">{t("account.optionalNote")}</p>
          </div>
        )}
      </section>
    </Layout>
  );
};

export default AccountPage;
