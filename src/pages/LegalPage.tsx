import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";

const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || "";
const UPDATED = "12 December 2026";

interface Section {
  heading: string;
  body: string[];
}

const PRIVACY_EN: Section[] = [
  {
    heading: "The short version",
    body: [
      "Sirat has no accounts, no advertising and no analytics. We do not sell or share personal data.",
      "Most of what you do in Sirat stays in your own browser.",
    ],
  },
  {
    heading: "What stays on your device",
    body: [
      "Your language, theme, prayer location and calculation method, Quran bookmarks and reading position, khatmah plan, adhkar and tasbih progress, saved books, daily challenge progress and your study notes are kept in your browser's local storage. Clearing your browser data removes them. They are never sent to our server.",
    ],
  },
  {
    heading: "What is sent to other services",
    body: [
      "Prayer times: your coordinates go to api.aladhan.com. Your place name is looked up at api.bigdatacloud.net. If you do not share your location, ipwho.is estimates it from your IP address. City search uses geocoding-api.open-meteo.com.",
      "Mosque finder: your coordinates go to OpenStreetMap services (Nominatim and Overpass).",
      "Quran text, translations and recitations load from api.alquran.cloud, api.quran.com and cdn.islamic.network. Radio streams play straight from the broadcasters.",
      "Fonts load from Google Fonts and some photos from Unsplash. These services see your IP address, as any website does.",
    ],
  },
  {
    heading: "Sharing an ayah",
    body: [
      "When you share an ayah, the generated image and the verse text are uploaded to our server so the link can show a preview. Anyone with the link can see it. Shares are deleted automatically after 7 days. Nothing that identifies you is stored with them.",
    ],
  },
  {
    heading: "Children",
    body: [
      "The kids section collects no personal information. Quiz scores and progress stay on the device.",
    ],
  },
];

const PRIVACY_AR: Section[] = [
  {
    heading: "باختصار",
    body: [
      "لا يحتوي صراط على حسابات ولا إعلانات ولا أدوات تحليل، ولا نبيع البيانات الشخصية ولا نشاركها.",
      "معظم ما تفعله في صراط يبقى في متصفحك.",
    ],
  },
  {
    heading: "ما يبقى على جهازك",
    body: [
      "اللغة والمظهر وموقع الصلاة وطريقة الحساب والعلامات المرجعية وموضع القراءة وخطة الختمة وتقدم الأذكار والتسبيح والكتب المحفوظة وتقدم التحديات وملاحظاتك الدراسية تُحفظ في التخزين المحلي لمتصفحك، ويحذفها مسح بيانات المتصفح، ولا تُرسل إلى خادمنا.",
    ],
  },
  {
    heading: "ما يُرسل إلى خدمات أخرى",
    body: [
      "مواقيت الصلاة: تُرسل إحداثياتك إلى api.aladhan.com، ويُستعلم عن اسم المكان من api.bigdatacloud.net. وإن لم تشارك موقعك يقدّره ipwho.is من عنوان IP. ويستخدم البحث عن المدن geocoding-api.open-meteo.com.",
      "البحث عن المساجد: تُرسل إحداثياتك إلى خدمات OpenStreetMap (Nominatim وOverpass).",
      "نصوص القرآن والترجمات والتلاوات تُحمّل من api.alquran.cloud وapi.quran.com وcdn.islamic.network، وتُبث الإذاعات مباشرة من مصادرها.",
      "تُحمّل الخطوط من Google Fonts وبعض الصور من Unsplash، وترى هذه الخدمات عنوان IP الخاص بك كأي موقع.",
    ],
  },
  {
    heading: "مشاركة آية",
    body: [
      "عند مشاركة آية تُرفع الصورة ونص الآية إلى خادمنا ليظهر الرابط بمعاينة، ويمكن لأي شخص لديه الرابط رؤيتها، وتُحذف تلقائيًا بعد 7 أيام، ولا يُحفظ معها ما يدل على هويتك.",
    ],
  },
  {
    heading: "الأطفال",
    body: ["لا يجمع ركن الأطفال أي معلومات شخصية، وتبقى النتائج والتقدم على الجهاز."],
  },
];

const TERMS_EN: Section[] = [
  {
    heading: "Using Sirat",
    body: [
      "Sirat is a free educational resource, provided as it is. You may use it for personal study and teaching.",
    ],
  },
  {
    heading: "Religious content",
    body: [
      "Lessons, answers and articles are general education, not a fatwa. For rulings on your own situation, ask a qualified scholar.",
      "Prayer times are calculated, not observed. Check them against your local mosque, especially for Fajr, Isha and the start of Ramadan.",
    ],
  },
  {
    heading: "What you share",
    body: [
      "Do not upload anything unlawful or anything you do not have the right to share. We may remove shared content at any time.",
    ],
  },
  {
    heading: "Other services",
    body: [
      "Sirat links to and loads content from other services (see the privacy policy). We are not responsible for their availability or content.",
    ],
  },
];

const TERMS_AR: Section[] = [
  {
    heading: "استخدام صراط",
    body: ["صراط مورد تعليمي مجاني يُقدَّم كما هو، ويمكنك استخدامه للدراسة والتعليم."],
  },
  {
    heading: "المحتوى الديني",
    body: [
      "الدروس والإجابات والمقالات تعليم عام وليست فتوى، وفي المسائل الخاصة بك اسأل عالمًا مؤهلًا.",
      "مواقيت الصلاة محسوبة لا مرصودة، فراجعها مع مسجدك المحلي، خاصة الفجر والعشاء وبداية رمضان.",
    ],
  },
  {
    heading: "ما تشاركه",
    body: ["لا ترفع محتوى مخالفًا للقانون أو لا تملك حق مشاركته، ويحق لنا حذف المحتوى المشارك في أي وقت."],
  },
  {
    heading: "الخدمات الأخرى",
    body: ["يرتبط صراط بخدمات أخرى ويحمّل منها محتوى (انظر سياسة الخصوصية)، ولسنا مسؤولين عن توفرها أو محتواها."],
  },
];

const LegalPage = ({ kind }: { kind: "privacy" | "terms" }) => {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language?.startsWith("ar");
  const sections =
    kind === "privacy" ? (isAr ? PRIVACY_AR : PRIVACY_EN) : isAr ? TERMS_AR : TERMS_EN;

  return (
    <Layout>
      <article className="container mx-auto max-w-2xl px-4 py-12">
        <h1 className="mb-2 font-display text-3xl font-bold text-foreground">
          {kind === "privacy" ? t("legal.privacy") : t("legal.terms")}
        </h1>
        <p className="mb-8 text-sm text-muted-foreground">
          {t("legal.updated")}: {UPDATED}
        </p>
        {sections.map((s) => (
          <section key={s.heading} className="mb-7">
            <h2 className="mb-2 font-display text-xl font-bold text-foreground">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p} className="mb-3 leading-relaxed text-muted-foreground">
                {p}
              </p>
            ))}
          </section>
        ))}
        <section id="contact" className="mt-10 rounded-xl border border-border bg-card p-5">
          <h2 className="mb-2 font-display text-xl font-bold text-foreground">{t("legal.contact")}</h2>
          {CONTACT_EMAIL ? (
            <p className="text-muted-foreground">
              {t("legal.contactBody")}{" "}
              <a className="font-semibold text-primary underline" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </p>
          ) : (
            <p className="text-muted-foreground">{t("legal.contactBody")}</p>
          )}
        </section>
      </article>
    </Layout>
  );
};

export default LegalPage;
