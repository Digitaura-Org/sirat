const API_BASE = import.meta.env.VITE_API_URL || "/api";

export type CollectionName =
  | "scholars"
  | "blogPosts"
  | "books"
  | "videos"
  | "adhkar"
  | "dailyKnowledge"
  | "islamicEvents"
  | "tasbihPresets"
  | "forumPosts";

function getToken(): string | null {
  return localStorage.getItem("sirat-admin-token");
}

export function setAuthToken(token: string | null) {
  if (token) localStorage.setItem("sirat-admin-token", token);
  else localStorage.removeItem("sirat-admin-token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

export const api = {
  login: (username: string, password: string) =>
    request<{ token: string; username: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  me: () => request<{ username: string; role: string }>("/auth/me"),

  stats: () => request<Record<string, number>>("/stats"),

  getSettings: () => request<Record<string, unknown>>("/settings"),

  updateSettings: (data: Record<string, unknown>) =>
    request<Record<string, unknown>>("/settings", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  uploadModuleImage: (moduleKey: string, dataUrl: string) =>
    request<{ url: string }>("/upload/module-image", {
      method: "POST",
      body: JSON.stringify({ moduleKey, dataUrl }),
    }),

  list: <T = Record<string, unknown>>(collection: CollectionName, category?: string) => {
    const q = category ? `?category=${encodeURIComponent(category)}` : "";
    return request<T[]>(`/content/${collection}${q}`);
  },

  get: <T = Record<string, unknown>>(collection: CollectionName, id: string) =>
    request<T>(`/content/${collection}/${id}`),

  create: <T = Record<string, unknown>>(collection: CollectionName, data: Partial<T>) =>
    request<T>(`/content/${collection}`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: <T = Record<string, unknown>>(
    collection: CollectionName,
    id: string,
    data: Partial<T>
  ) =>
    request<T>(`/content/${collection}/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  remove: (collection: CollectionName, id: string) =>
    request<{ success: boolean }>(`/content/${collection}/${id}`, {
      method: "DELETE",
    }),
};
