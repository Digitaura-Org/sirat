import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Calculator, Coins, DollarSign, Building, RotateCcw, Info } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";

interface AssetField {
  key: string;
  labelKey: string;
  icon: React.ReactNode;
  value: number;
}

// Current approximate Nisab thresholds (USD)
const GOLD_NISAB_GRAMS = 85;
const SILVER_NISAB_GRAMS = 595;
const GOLD_PRICE_PER_GRAM = 75; // approx USD
const SILVER_PRICE_PER_GRAM = 0.95; // approx USD
const ZAKAT_RATE = 0.025;

const ZakatPage = () => {
  const { t } = useTranslation();
  const [currency, setCurrency] = useState("USD");
  const [cashSavings, setCashSavings] = useState(0);
  const [bankBalance, setBankBalance] = useState(0);
  const [goldValue, setGoldValue] = useState(0);
  const [silverValue, setSilverValue] = useState(0);
  const [investments, setInvestments] = useState(0);
  const [businessAssets, setBusinessAssets] = useState(0);
  const [debtsOwed, setDebtsOwed] = useState(0);
  const [expenses, setExpenses] = useState(0);

  const totalAssets = cashSavings + bankBalance + goldValue + silverValue + investments + businessAssets;
  const totalDeductions = debtsOwed + expenses;
  const netWealth = Math.max(totalAssets - totalDeductions, 0);
  const goldNisab = GOLD_NISAB_GRAMS * GOLD_PRICE_PER_GRAM;
  const silverNisab = SILVER_NISAB_GRAMS * SILVER_PRICE_PER_GRAM;
  const nisab = Math.min(goldNisab, silverNisab);
  const isZakatDue = netWealth >= nisab;
  const zakatAmount = isZakatDue ? netWealth * ZAKAT_RATE : 0;

  const fields: { label: string; value: number; setter: (v: number) => void; icon: React.ReactNode }[] = [
    { label: t("zakat.cashSavings"), value: cashSavings, setter: setCashSavings, icon: <DollarSign className="w-4 h-4" /> },
    { label: t("zakat.bankBalance"), value: bankBalance, setter: setBankBalance, icon: <Building className="w-4 h-4" /> },
    { label: t("zakat.goldValue"), value: goldValue, setter: setGoldValue, icon: <Coins className="w-4 h-4" /> },
    { label: t("zakat.silverValue"), value: silverValue, setter: setSilverValue, icon: <Coins className="w-4 h-4" /> },
    { label: t("zakat.investments"), value: investments, setter: setInvestments, icon: <Building className="w-4 h-4" /> },
    { label: t("zakat.businessAssets"), value: businessAssets, setter: setBusinessAssets, icon: <Building className="w-4 h-4" /> },
  ];

  const deductionFields: { label: string; value: number; setter: (v: number) => void }[] = [
    { label: t("zakat.debtsOwed"), value: debtsOwed, setter: setDebtsOwed },
    { label: t("zakat.immediateExpenses"), value: expenses, setter: setExpenses },
  ];

  const reset = () => {
    setCashSavings(0); setBankBalance(0); setGoldValue(0); setSilverValue(0);
    setInvestments(0); setBusinessAssets(0); setDebtsOwed(0); setExpenses(0);
  };

  return (
    <Layout>
      <section className="gradient-hero py-16 text-center text-primary-foreground">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="container mx-auto px-4">
          <Calculator className="w-12 h-12 mx-auto mb-4 opacity-80" />
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">{t("zakat.title")}</h1>
          <p className="text-primary-foreground/80 max-w-lg mx-auto">{t("zakat.subtitle")}</p>
        </motion.div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          {/* Nisab Info */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="islamic-card p-5 mb-8 bg-accent/5 border-accent/20"
          >
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-display font-bold text-foreground mb-1">{t("zakat.nisabInfo")}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {t("zakat.nisabDesc", { goldGrams: GOLD_NISAB_GRAMS, silverGrams: SILVER_NISAB_GRAMS })}
                </p>
                <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                  <span>{t("zakat.goldNisab")}: ~${goldNisab.toLocaleString()}</span>
                  <span>{t("zakat.silverNisab")}: ~${silverNisab.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Currency */}
          <div className="flex justify-end mb-4">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="text-sm border border-border rounded-lg px-3 py-2 bg-background text-foreground"
            >
              {["USD", "EUR", "GBP", "SAR", "AED", "EGP", "MYR", "PKR", "INR", "IDR", "TRY"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Assets */}
          <div className="islamic-card p-5 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-foreground">{t("zakat.assets")}</h3>
              <button onClick={reset} className="text-xs text-destructive flex items-center gap-1 hover:underline">
                <RotateCcw className="w-3 h-3" /> {t("zakat.reset")}
              </button>
            </div>
            <div className="space-y-3">
              {fields.map((f) => (
                <div key={f.label} className="flex items-center gap-3">
                  <div className="text-accent flex-shrink-0">{f.icon}</div>
                  <label className="text-sm text-foreground flex-1 min-w-0">{f.label}</label>
                  <div className="relative w-36">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{currency}</span>
                    <input
                      type="number"
                      min={0}
                      value={f.value || ""}
                      onChange={(e) => f.setter(Number(e.target.value) || 0)}
                      className="w-full pl-12 pr-3 py-2 text-sm text-end border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-accent focus:outline-none"
                      placeholder="0"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Deductions */}
          <div className="islamic-card p-5 mb-6">
            <h3 className="font-display font-bold text-foreground mb-4">{t("zakat.deductions")}</h3>
            <div className="space-y-3">
              {deductionFields.map((f) => (
                <div key={f.label} className="flex items-center gap-3">
                  <label className="text-sm text-foreground flex-1">{f.label}</label>
                  <div className="relative w-36">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{currency}</span>
                    <input
                      type="number"
                      min={0}
                      value={f.value || ""}
                      onChange={(e) => f.setter(Number(e.target.value) || 0)}
                      className="w-full pl-12 pr-3 py-2 text-sm text-end border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-accent focus:outline-none"
                      placeholder="0"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Result */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`islamic-card p-6 text-center ${isZakatDue ? "border-accent/30 bg-accent/5" : "border-border"}`}
          >
            <h3 className="font-display text-lg font-bold text-foreground mb-4">{t("zakat.result")}</h3>
            <div className="grid grid-cols-3 gap-4 mb-5 text-sm">
              <div>
                <p className="text-muted-foreground">{t("zakat.totalAssets")}</p>
                <p className="font-bold text-foreground text-lg">{currency} {totalAssets.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">{t("zakat.deductions")}</p>
                <p className="font-bold text-destructive text-lg">− {currency} {totalDeductions.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">{t("zakat.netWealth")}</p>
                <p className="font-bold text-foreground text-lg">{currency} {netWealth.toLocaleString()}</p>
              </div>
            </div>

            {isZakatDue ? (
              <div className="bg-accent/10 rounded-xl p-5">
                <p className="text-sm text-muted-foreground mb-1">{t("zakat.zakatDue")}</p>
                <p className="text-4xl font-bold text-accent font-display">
                  {currency} {zakatAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-muted-foreground mt-2">(2.5% × {currency} {netWealth.toLocaleString()})</p>
              </div>
            ) : (
              <div className="bg-muted/50 rounded-xl p-5">
                <p className="text-sm text-muted-foreground">{t("zakat.belowNisab")}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t("zakat.nisabThreshold")}: {currency} {nisab.toLocaleString()}
                </p>
              </div>
            )}
          </motion.div>

          {/* Disclaimer */}
          <p className="text-xs text-muted-foreground text-center mt-6 max-w-md mx-auto">
            {t("zakat.disclaimer")}
          </p>
        </div>
      </section>
    </Layout>
  );
};

export default ZakatPage;
