import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatTitle, getRouteMeta } from "@/lib/routeMeta";

function setMeta(selector: string, attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

/** Keeps <title>, description and og tags in step with the route and language. */
const RouteMetaSync = () => {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const arabic = i18n.language?.startsWith("ar");

  useEffect(() => {
    // Admin pages keep a generic title; unknown paths get a "not found" title from NotFound.
    if (pathname.startsWith("/admin")) {
      document.title = "Sirat Admin";
      return;
    }
    const meta = getRouteMeta(pathname);
    if (!meta) return;
    const title = formatTitle(meta, !!arabic);
    const description = arabic ? meta.descriptionAr : meta.description;
    document.title = title;
    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
  }, [pathname, arabic]);

  return null;
};

export default RouteMetaSync;
