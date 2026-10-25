import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { api, setAuthToken } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleLang = () => {
    const next = isAr ? "en" : "ar";
    i18n.changeLanguage(next);
    localStorage.setItem("lang", next);
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = next;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { token } = await api.login(username, password);
      setAuthToken(token);
      toast.success(t("admin.welcomeBack"));
      navigate("/admin");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("admin.loginFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center bg-secondary islamic-pattern px-4 ${
        isAr ? "font-arabic" : ""
      }`}
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="w-full max-w-md islamic-card p-8 relative">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="absolute top-4 end-4 gap-1"
          onClick={toggleLang}
        >
          <Languages className="w-4 h-4" />
          {isAr ? "EN" : "ع"}
        </Button>
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full gradient-hero flex items-center justify-center font-arabic text-xl text-primary-foreground">
            س
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">{t("admin.title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("admin.subtitle")}</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">{t("admin.username")}</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">{t("admin.password")}</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? t("admin.signingIn") : t("admin.signIn")}
          </Button>
        </form>
        <p className="text-xs text-muted-foreground text-center mt-6">{t("admin.defaultCreds")}</p>
      </div>
    </div>
  );
};

export default AdminLogin;
