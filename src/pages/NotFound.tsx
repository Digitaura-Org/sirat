import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";

const NotFound = () => {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = `${t("notFound.title")} — Sirat`;
    // Tell crawlers this soft 404 is not a real page.
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    return () => robots.remove();
  }, [t]);

  return (
    <Layout>
      <section className="flex min-h-[60vh] items-center justify-center px-4 py-16">
        <div className="text-center">
          <p className="mb-2 font-display text-6xl font-bold text-primary">404</p>
          <h1 className="mb-3 font-display text-2xl font-bold text-foreground">{t("notFound.title")}</h1>
          <p className="mb-6 text-muted-foreground">{t("notFound.body")}</p>
          <Link
            to="/"
            className="inline-flex rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground hover:opacity-90"
          >
            {t("notFound.home")}
          </Link>
        </div>
      </section>
    </Layout>
  );
};

export default NotFound;
