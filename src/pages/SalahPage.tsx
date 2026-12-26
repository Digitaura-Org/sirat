import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import PrayerTimes from "@/components/PrayerTimes";
import QiblaCompass from "@/components/QiblaCompass";

const SalahPage = () => {
  const { t } = useTranslation();

  return (
    <Layout>
      <section className="py-5 md:py-10">
        <div className="container mx-auto px-4">
          <IslamicHeader
            title={t("nav.salah")}
            subtitle={t("prayerTimes.title")}
            arabicText="إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا"
            className="mb-5"
          />
          <div className="grid gap-4 md:grid-cols-2">
            <PrayerTimes />
            <QiblaCompass />
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default SalahPage;
