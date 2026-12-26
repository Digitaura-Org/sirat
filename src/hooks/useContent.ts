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
    placeholderData: () => fallback,
    retry: 1,
  });
}

export function useSettings<T = Record<string, unknown>>(fallback?: T) {
  return useQuery<T, Error, T, string[]>({
    queryKey: ["settings"],
    queryFn: () => api.getSettings() as Promise<T>,
    staleTime: 60_000,
    // Settings are plain objects. React Query can't prove a generic T isn't a function
    // (it would treat one as an updater), so the cast only skips that check.
    placeholderData: fallback as never,
    retry: 1,
  });
}
