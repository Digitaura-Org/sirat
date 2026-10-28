import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import PrayerTimes from "@/components/PrayerTimes";
import QiblaCompass from "@/components/QiblaCompass";

const SalahPage = () => {
  const { t } = useTranslation();

  return (
    <Layout>
      <section className="py-10 islamic-pattern">
        <div className="container mx-auto px-4">
          <IslamicHeader
            title={t("nav.salah")}
            subtitle={t("prayerTimes.title")}
            arabicText="إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا"
            className="mb-8"
          />
          <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
            <PrayerTimes />
            <QiblaCompass />
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default SalahPage;
