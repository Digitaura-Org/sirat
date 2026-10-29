import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Star, Calendar } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { useContent } from "@/hooks/useContent";

const HIJRI_MONTHS = [
  "Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani",
  "Jumada al-Ula", "Jumada al-Thani", "Rajab", "Sha'ban",
  "Ramadan", "Shawwal", "Dhul Qi'dah", "Dhul Hijjah",
];

const HIJRI_MONTHS_AR = [
  "مُحَرَّم", "صَفَر", "رَبِيع الأَوَّل", "رَبِيع الثَّانِي",
  "جُمَادَى الأُولَى", "جُمَادَى الآخِرَة", "رَجَب", "شَعْبَان",
  "رَمَضَان", "شَوَّال", "ذُو القَعْدَة", "ذُو الحِجَّة",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_AR = ["أحد", "إثن", "ثلاث", "أربع", "خميس", "جمعة", "سبت"];

interface IslamicEvent {
  id?: string;
  month: number; // 1-indexed hijri month
  day: number;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr?: string;
  color: string;
}

const islamicEvents: IslamicEvent[] = [
  { month: 1, day: 1, name: "Islamic New Year", nameAr: "رأس السنة الهجرية", description: "The first day of the Islamic calendar.", color: "bg-primary" },
  { month: 1, day: 10, name: "Day of Ashura", nameAr: "يوم عاشوراء", description: "Fasting recommended. Commemorates the day Allah saved Musa.", color: "bg-primary" },
  { month: 3, day: 12, name: "Mawlid al-Nabi ﷺ", nameAr: "المولد النبوي الشريف", description: "Birth of Prophet Muhammad ﷺ.", color: "bg-accent" },
  { month: 7, day: 27, name: "Isra & Mi'raj", nameAr: "الإسراء والمعراج", description: "Night Journey and Ascension of Prophet Muhammad ﷺ.", color: "bg-accent" },
  { month: 8, day: 15, name: "Shab-e-Barat", nameAr: "ليلة النصف من شعبان", description: "Night of Forgiveness.", color: "bg-primary" },
  { month: 9, day: 1, name: "Start of Ramadan", nameAr: "بداية رمضان", description: "The blessed month of fasting begins.", color: "bg-accent" },
  { month: 9, day: 27, name: "Laylat al-Qadr", nameAr: "ليلة القدر", description: "The Night of Power — better than a thousand months.", color: "bg-accent" },
  { month: 10, day: 1, name: "Eid al-Fitr", nameAr: "عيد الفطر", description: "Festival of breaking the fast.", color: "bg-accent" },
  { month: 12, day: 8, name: "Day of Tarwiyah", nameAr: "يوم التروية", description: "Start of Hajj rituals.", color: "bg-primary" },
  { month: 12, day: 9, name: "Day of Arafah", nameAr: "يوم عرفة", description: "Standing at Arafah — fasting highly recommended.", color: "bg-accent" },
  { month: 12, day: 10, name: "Eid al-Adha", nameAr: "عيد الأضحى", description: "Festival of Sacrifice.", color: "bg-accent" },
];

// Simple Hijri conversion approximation
function gregorianToHijri(date: Date) {
  const jd = Math.floor((date.getTime() - new Date(1970, 0, 1).getTime()) / 86400000) + 2440588;
  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j = Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) + Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 = l2 - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * l3) / 709);
  const day = l3 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month, day };
}

function hijriMonthLength(year: number, month: number): number {
  // Approximate: odd months = 30 days, even = 29, with leap year adjustment
  if (month % 2 === 1) return 30;
  if (month === 12 && [2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29].includes(year % 30)) return 30;
  return 29;
}

function getFirstDayOfHijriMonth(year: number, month: number): number {
  // Approximate by converting back
  const epoch = new Date(622, 6, 19).getTime();
  const daysInYear = (y: number) => {
    let d = 0;
    for (let m = 1; m <= 12; m++) d += hijriMonthLength(y, m);
    return d;
  };
  let totalDays = 0;
  for (let y = 1; y < year; y++) totalDays += daysInYear(y);
  for (let m = 1; m < month; m++) totalDays += hijriMonthLength(year, m);
  const date = new Date(epoch + totalDays * 86400000);
  return date.getDay();
}

const HijriCalendarPage = () => {
  const { data: events = islamicEvents } = useContent<IslamicEvent>("islamicEvents", islamicEvents);
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const today = new Date();
  const hijriToday = gregorianToHijri(today);

  const [viewMonth, setViewMonth] = useState(hijriToday.month);
  const [viewYear, setViewYear] = useState(hijriToday.year);

  const daysInMonth = hijriMonthLength(viewYear, viewMonth);
  const firstDay = getFirstDayOfHijriMonth(viewYear, viewMonth);

  const monthEvents = useMemo(
    () => events.filter((e) => e.month === viewMonth),
    [events, viewMonth]
  );

  const prev = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };
  const next = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };

  const getEventForDay = (day: number) => monthEvents.find((e) => e.day === day);
  const weekdays = isAr ? WEEKDAYS_AR : WEEKDAYS;
  const monthName = isAr ? HIJRI_MONTHS_AR[viewMonth - 1] : HIJRI_MONTHS[viewMonth - 1];

  return (
    <Layout>
      <section className="py-8 md:py-16 islamic-pattern min-h-screen">
        <div className="container mx-auto px-3 md:px-4">
          <IslamicHeader
            title={t("hijriCalendar.title")}
            subtitle={t("hijriCalendar.subtitle")}
            arabicText="يَسْأَلُونَكَ عَنِ الْأَهِلَّةِ"
            className="mb-8"
          />

          {/* Today's Hijri Date */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-md mx-auto mb-8 text-center">
            <div className="islamic-card p-5">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{t("hijriCalendar.today")}</p>
              <p className="font-display text-2xl font-bold text-foreground">
                {hijriToday.day} {isAr ? HIJRI_MONTHS_AR[hijriToday.month - 1] : HIJRI_MONTHS[hijriToday.month - 1]} {hijriToday.year} AH
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {today.toLocaleDateString(isAr ? "ar-SA" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </p>
            </div>
          </motion.div>

          {/* Calendar Grid */}
          <div className="max-w-lg mx-auto mb-8">
            <div className="islamic-card p-4 md:p-6">
              {/* Month Nav */}
              <div className="flex items-center justify-between mb-4">
                <button onClick={prev} className="p-2 rounded-lg hover:bg-muted transition-colors">
                  <ChevronLeft className="w-5 h-5 text-foreground" />
                </button>
                <div className="text-center">
                  <p className="font-display text-lg font-bold text-foreground">{monthName}</p>
                  <p className="text-xs text-muted-foreground">{viewYear} AH</p>
                </div>
                <button onClick={next} className="p-2 rounded-lg hover:bg-muted transition-colors">
                  <ChevronRight className="w-5 h-5 text-foreground" />
                </button>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-1 mb-1">
                {weekdays.map((d) => (
                  <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-1">{d}</div>
                ))}
              </div>

              {/* Days */}
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const event = getEventForDay(day);
                  const isToday = viewMonth === hijriToday.month && viewYear === hijriToday.year && day === hijriToday.day;
                  return (
                    <button
                      key={day}
                      className={`relative aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition-all ${
                        isToday
                          ? "bg-primary text-primary-foreground font-bold shadow-md"
                          : event
                          ? "bg-accent/20 text-accent-foreground font-semibold hover:bg-accent/30"
                          : "hover:bg-muted text-foreground"
                      }`}
                      title={event ? (isAr ? event.nameAr : event.name) : undefined}
                    >
                      {day}
                      {event && (
                        <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-accent" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Events List */}
          <div className="max-w-lg mx-auto">
            <h3 className="font-display text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              {t("hijriCalendar.events")}
            </h3>
            {monthEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">{t("hijriCalendar.noEvents")}</p>
            ) : (
              <div className="space-y-3">
                {monthEvents.map((event) => (
                  <motion.div
                    key={event.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="islamic-card p-4 flex items-start gap-3"
                  >
                    <div className={`w-10 h-10 rounded-xl ${event.color}/15 flex items-center justify-center shrink-0`}>
                      <Star className="w-5 h-5 text-accent" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-foreground">{isAr ? event.nameAr : event.name}</p>
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                          {event.day} {monthName}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {isAr ? event.descriptionAr || event.description : event.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* All Events Overview */}
          <div className="max-w-2xl mx-auto mt-12">
            <h3 className="font-display text-lg font-bold text-foreground mb-4 text-center">{t("hijriCalendar.importantDates")}</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {events.map((event, i) => (
                <motion.div
                  key={event.name}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border hover:border-primary/20 transition-all cursor-pointer"
                  onClick={() => { setViewMonth(event.month); }}
                >
                  <span className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center text-accent font-bold text-xs">{event.day}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{isAr ? event.nameAr : event.name}</p>
                    <p className="text-xs text-muted-foreground">{isAr ? HIJRI_MONTHS_AR[event.month - 1] : HIJRI_MONTHS[event.month - 1]}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default HijriCalendarPage;
