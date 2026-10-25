import { useQuery } from "@tanstack/react-query";
import { api, CollectionName } from "@/lib/api";

export function useContent<T = Record<string, unknown>>(
  collection: CollectionName,
  fallback: T[] = [],
  category?: string
) {
  return useQuery({
    queryKey: ["content", collection, category],
    queryFn: () => api.list<T>(collection, category),
    staleTime: 60_000,
    placeholderData: fallback,
    retry: 1,
  });
}

export function useSettings<T = Record<string, unknown>>(fallback?: T) {
  return useQuery({
    queryKey: ["settings"],
    queryFn: () => api.getSettings() as Promise<T>,
    staleTime: 60_000,
    placeholderData: fallback,
    retry: 1,
  });
}
