import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "@/lib/api";
import { COLLECTIONS } from "./adminConfig";

const AdminDashboard = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState<Record<string, number>>({});

  useEffect(() => {
    api.stats().then(setStats).catch(() => setStats({}));
  }, []);

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-foreground mb-2">{t("admin.dashboard")}</h1>
      <p className="text-muted-foreground mb-8">{t("admin.dashboardSubtitle")}</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {COLLECTIONS.map((c) => (
          <Link
            key={c.name}
            to={`/admin/${c.name}`}
            className="islamic-card p-5 hover-lift transition-shadow hover:shadow-md"
          >
            <p className="text-3xl font-display font-bold text-primary mb-1">
              {stats[c.name] ?? "—"}
            </p>
            <p className="font-semibold text-foreground">
              {t(`admin.collections.${c.name}.label`, { defaultValue: c.label })}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {t(`admin.collections.${c.name}.description`, { defaultValue: c.description })}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
