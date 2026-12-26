import { useEffect, useState } from "react";

/**
 * Optional account sync. Personal data lives in localStorage; when the user signs in,
 * each item below is copied to their account and merged by "last change wins".
 */
const API_BASE = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "sirat-user-token";
const USER_KEY = "sirat-user";
const META_KEY = "sirat-sync-meta";
const EVENT = "sirat-sync-change";

export const SYNC_KEYS = [
  "sirat-ayah-bookmarks",
  "sirat-bookmarks",
  "sirat-reading-progress",
  "sirat-khatmah-plan",
  "sirat-hifz",
  "sirat-tracker",
  "sirat-adhan-settings",
  "sirat-names-memorized",
  "sirat-notes",
  "sirat-ramadan-tracker",
  "sirat-ramadan-quran-goal",
  "sirat-tasbih-history",
  "sirat-tasbih-targets",
  "sirat-radio-favorites",
  "sirat-saved-books",
  "sirat-prayer-settings",
  "daily-challenge-progress",
] as const;

export interface SyncUser {
  id: string;
  email: string;
  displayName: string | null;
}

interface RemoteItem {
  value: unknown;
  updatedAt: number;
}

interface SyncMeta {
  /** Raw localStorage string last synced for each key. */
  synced: Record<string, string | null>;
  /** Server timestamp of the copy we last synced. */
  remoteAt: Record<string, number>;
  lastSync?: number;
}

export type SyncStatus = "idle" | "syncing" | "error";

let status: SyncStatus = "idle";
let lastError: string | null = null;

function emit() {
  window.dispatchEvent(new Event(EVENT));
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export function getUser(): SyncUser | null {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null") as SyncUser | null;
  } catch {
    return null;
  }
}

function loadMeta(): SyncMeta {
  try {
    const m = JSON.parse(localStorage.getItem(META_KEY) || "{}") as Partial<SyncMeta>;
    return { synced: m.synced ?? {}, remoteAt: m.remoteAt ?? {}, lastSync: m.lastSync };
  } catch {
    return { synced: {}, remoteAt: {} };
  }
}

const saveMeta = (m: SyncMeta) => localStorage.setItem(META_KEY, JSON.stringify(m));

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers as Record<string, string> | undefined),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    // Token expired or account removed: sign out locally, keep the data.
    clearSession();
  }
  if (!res.ok) throw new Error((body as { error?: string }).error || res.statusText);
  return body as T;
}

function setSession(token: string, user: SyncUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  // A new account starts from a clean slate so local data is uploaded, not discarded.
  saveMeta({ synced: {}, remoteAt: {} });
  emit();
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(META_KEY);
  emit();
}

export async function register(email: string, password: string, displayName: string) {
  const r = await call<{ token: string; user: SyncUser }>("/user/register", {
    method: "POST",
    body: JSON.stringify({ email, password, displayName }),
  });
  setSession(r.token, r.user);
  await syncNow();
}

export async function signIn(email: string, password: string) {
  const r = await call<{ token: string; user: SyncUser }>("/user/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setSession(r.token, r.user);
  await syncNow();
}

export function signOut() {
  clearSession();
}

export async function deleteAccount() {
  await call("/user/me", { method: "DELETE" });
  clearSession();
}

/**
 * Decide what to do with one key. Exported for tests.
 * - first sync on this device: the account's copy wins where it has one
 * - local changed since last sync → upload it
 * - otherwise, server has a newer copy → download it
 */
export function planKey(
  local: string | null,
  lastSynced: string | null | undefined,
  remote: RemoteItem | undefined,
  lastRemoteAt: number | undefined,
  firstSync = false,
): "push" | "pull" | "none" {
  if (firstSync && remote) return local === (typeof remote.value === "string" ? remote.value : JSON.stringify(remote.value)) ? "none" : "pull";
  const localChanged = local !== (lastSynced ?? null);
  const remoteNewer = !!remote && remote.updatedAt > (lastRemoteAt ?? 0);
  if (localChanged && local !== null) return "push";
  if (remoteNewer) return "pull";
  return "none";
}

let running: Promise<void> | null = null;

export function syncNow(): Promise<void> {
  if (!getToken()) return Promise.resolve();
  if (running) return running;
  running = (async () => {
    status = "syncing";
    lastError = null;
    emit();
    try {
      const { items: remote } = await call<{ items: Record<string, RemoteItem> }>("/user/data");
      const meta = loadMeta();
      const firstSync = !meta.lastSync;
      const push: Record<string, RemoteItem> = {};
      const pulled: string[] = [];
      const now = Date.now();

      for (const key of SYNC_KEYS) {
        const local = localStorage.getItem(key);
        const action = planKey(local, meta.synced[key], remote[key], meta.remoteAt[key], firstSync);
        if (action === "none" && firstSync && remote[key]) {
          meta.synced[key] = local;
          meta.remoteAt[key] = remote[key].updatedAt;
        }
        // Values travel as the exact localStorage string, so nothing is lost in a round trip.
        if (action === "push" && local !== null) {
          push[key] = { value: local, updatedAt: now };
        } else if (action === "pull" && remote[key]) {
          const v = remote[key].value;
          const raw = typeof v === "string" ? v : JSON.stringify(v);
          localStorage.setItem(key, raw);
          meta.synced[key] = raw;
          meta.remoteAt[key] = remote[key].updatedAt;
          pulled.push(key);
        }
      }

      if (Object.keys(push).length) {
        const { items: stored } = await call<{ items: Record<string, RemoteItem> }>("/user/data", {
          method: "PUT",
          body: JSON.stringify({ items: push }),
        });
        for (const key of Object.keys(push)) {
          meta.synced[key] = localStorage.getItem(key);
          meta.remoteAt[key] = stored[key]?.updatedAt ?? now;
        }
      }

      meta.lastSync = Date.now();
      saveMeta(meta);
      // Let open pages re-read what changed.
      pulled.forEach((key) => window.dispatchEvent(new StorageEvent("storage", { key })));
      status = "idle";
    } catch (e) {
      status = "error";
      lastError = (e as Error).message;
    } finally {
      running = null;
      emit();
    }
  })();
  return running;
}

export function useSync() {
  const read = () => ({ user: getUser(), status, error: lastError, lastSync: loadMeta().lastSync });
  const [state, setState] = useState(read);
  useEffect(() => {
    const sync = () => setState(read());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return state;
}

/** Background sync: at start, when the app is hidden, when back online, and every few minutes. */
export function startAutoSync(): () => void {
  if (!getToken()) {
    // Start once the user signs in.
    const onChange = () => {
      if (getToken()) {
        window.removeEventListener(EVENT, onChange);
        stop = startAutoSync();
      }
    };
    let stop = () => window.removeEventListener(EVENT, onChange);
    window.addEventListener(EVENT, onChange);
    return () => stop();
  }
  syncNow();
  const onHidden = () => document.visibilityState === "hidden" && syncNow();
  const onOnline = () => syncNow();
  document.addEventListener("visibilitychange", onHidden);
  window.addEventListener("online", onOnline);
  const id = window.setInterval(() => syncNow(), 5 * 60 * 1000);
  return () => {
    document.removeEventListener("visibilitychange", onHidden);
    window.removeEventListener("online", onOnline);
    window.clearInterval(id);
  };
}
