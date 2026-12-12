/**
 * Sections taken out of the site until they have real content.
 * Their pages, admin collections and data stay in place: remove a path here to bring it back
 * (and add its entry back to ROUTE_META in routeMeta.ts so it is pre-rendered and in the sitemap).
 */
export const HIDDEN_PATHS = new Set<string>(["/animations", "/books", "/blog"]);

export const isHiddenPath = (path: string) => HIDDEN_PATHS.has(path);

/** Drop links to hidden sections from a list of `{ path }` items. */
export function visibleLinks<T extends { path: string }>(links: T[]): T[] {
  return links.filter((l) => !HIDDEN_PATHS.has(l.path));
}
