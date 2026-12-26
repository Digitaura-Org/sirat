import { isHiddenPath } from "@/lib/hiddenSections";
import {
  BookMarked,
  BookOpen,
  Calendar,
  CalendarCheck,
  Clock,
  Coins,
  Compass,
  GraduationCap,
  Hash,
  Heart,
  History,
  Home,
  Library,
  type LucideIcon,
  Map,
  NotebookPen,
  Moon,
  Radio,
  Repeat,
  Sparkles,
  Star,
  Target,
  Trophy,
  UserRound,
  Users,
  Video,
} from "lucide-react";

export type NavGroup = "core" | "worship" | "learn" | "community";

export interface NavItem {
  path: string;
  /** i18n key under `nav.*` */
  navKey: string;
  icon: LucideIcon;
  group: NavGroup;
  /** Extra search terms (both languages) for the command palette. */
  keywords?: string;
}

/** Single source of truth for every user-facing page. */
const ALL_NAV_ITEMS: NavItem[] = [
  { path: "/", navKey: "home", icon: Home, group: "core", keywords: "home الرئيسية" },
  { path: "/quran", navKey: "quranShort", icon: BookOpen, group: "core", keywords: "quran hadith mushaf القرآن الحديث مصحف" },
  { path: "/radio", navKey: "radio", icon: Radio, group: "core", keywords: "radio live stream listen إذاعة راديو استماع" },
  { path: "/salah", navKey: "salah", icon: Clock, group: "worship", keywords: "prayer times qibla الصلاة مواقيت القبلة" },
  { path: "/tracker", navKey: "tracker", icon: Target, group: "worship", keywords: "tracker goals streak qada missed prayers fasting متابعة أهداف قضاء صيام" },
  { path: "/hifz", navKey: "hifz", icon: Repeat, group: "worship", keywords: "hifz memorise memorize repeat حفظ تحفيظ تكرار" },
  { path: "/khatmah", navKey: "khatmah", icon: CalendarCheck, group: "worship", keywords: "khatmah khatm wird plan ختمة ورد" },
  { path: "/adhkar", navKey: "adhkar", icon: Heart, group: "worship", keywords: "adhkar dhikr dua morning evening أذكار دعاء" },
  { path: "/tasbih", navKey: "tasbih", icon: Hash, group: "worship", keywords: "tasbih counter تسبيح سبحة" },
  { path: "/names", navKey: "names", icon: Star, group: "worship", keywords: "99 names asma husna allah أسماء الله الحسنى" },
  { path: "/ramadan", navKey: "ramadan", icon: Moon, group: "worship", keywords: "ramadan fasting suhoor iftar رمضان صيام" },
  { path: "/zakat", navKey: "zakat", icon: Coins, group: "worship", keywords: "zakat calculator زكاة" },
  { path: "/hijri-calendar", navKey: "hijriCalendar", icon: Calendar, group: "worship", keywords: "hijri calendar date التقويم الهجري" },
  { path: "/learn", navKey: "learn", icon: GraduationCap, group: "learn", keywords: "learn pillars fiqh seerah تعلم أركان فقه سيرة" },
  { path: "/tajweed", navKey: "tajweed", icon: BookOpen, group: "learn", keywords: "tajweed rules تجويد" },
  { path: "/timeline", navKey: "timeline", icon: History, group: "learn", keywords: "timeline history تاريخ" },
  { path: "/history-map", navKey: "historyMap", icon: Map, group: "learn", keywords: "map history خريطة" },
  { path: "/scholars", navKey: "scholars", icon: Users, group: "learn", keywords: "scholars sahabah companions علماء صحابة" },
  { path: "/books", navKey: "books", icon: Library, group: "learn", keywords: "books library كتب مكتبة" },
  { path: "/kids", navKey: "kids", icon: Sparkles, group: "learn", keywords: "kids children stories games أطفال قصص" },
  { path: "/animations", navKey: "animations", icon: Video, group: "learn", keywords: "animations video stories رسوم متحركة" },
  { path: "/daily-challenges", navKey: "dailyChallenges", icon: Trophy, group: "community", keywords: "challenge quiz تحدي مسابقة" },
  { path: "/mosques", navKey: "mosques", icon: Compass, group: "community", keywords: "mosque nearby مسجد مساجد" },
  { path: "/account", navKey: "account", icon: UserRound, group: "community", keywords: "account sign in sync devices حساب دخول مزامنة" },
  { path: "/notes", navKey: "forum", icon: NotebookPen, group: "community", keywords: "notes questions journal ملاحظات أسئلة" },
  { path: "/blog", navKey: "blog", icon: BookMarked, group: "community", keywords: "blog articles مدونة مقالات" },
];

/** Every page that is currently shown (hidden sections left out). */
export const NAV_ITEMS: NavItem[] = ALL_NAV_ITEMS.filter((n) => !isHiddenPath(n.path));

export const NAV_GROUP_ORDER: NavGroup[] = ["core", "worship", "learn", "community"];
