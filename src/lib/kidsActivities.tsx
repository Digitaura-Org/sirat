import { ReactNode } from "react";
import { BookOpen, Gamepad2, HelpCircle, Play, Sparkles, Star } from "lucide-react";

export type KidsActivityKey =
  | "prophets"
  | "companions"
  | "quizzes"
  | "games"
  | "arabic"
  | "duas";

export interface KidsActivityMeta {
  key: KidsActivityKey;
  path: string;
  titleKey: string;
  descriptionKey: string;
  badgeKey: string;
  color: string;
  icon: ReactNode;
  arabicHeader: string;
}

export const KIDS_ACTIVITIES: KidsActivityMeta[] = [
  {
    key: "prophets",
    path: "/kids/prophets",
    titleKey: "kids.prophetStories",
    descriptionKey: "kids.prophetStoriesDesc",
    badgeKey: "kids.videos",
    color: "bg-primary",
    icon: <Play className="w-6 h-6" />,
    arabicHeader: "قَصَصُ الأَنْبِيَاءِ",
  },
  {
    key: "companions",
    path: "/kids/companions",
    titleKey: "kids.companionStories",
    descriptionKey: "kids.companionStoriesDesc",
    badgeKey: "kids.stories",
    color: "bg-accent",
    icon: <Star className="w-6 h-6" />,
    arabicHeader: "قَصَصُ الصَّحَابَةِ",
  },
  {
    key: "quizzes",
    path: "/kids/quizzes",
    titleKey: "kids.islamicQuizzes",
    descriptionKey: "kids.islamicQuizzesDesc",
    badgeKey: "kids.quizzes",
    color: "bg-emerald-light",
    icon: <HelpCircle className="w-6 h-6" />,
    arabicHeader: "اخْتَبِرْ مَعْلُومَاتِكَ",
  },
  {
    key: "games",
    path: "/kids/games",
    titleKey: "kids.miniGames",
    descriptionKey: "kids.miniGamesDesc",
    badgeKey: "kids.gamesBadge",
    color: "bg-warm-brown",
    icon: <Gamepad2 className="w-6 h-6" />,
    arabicHeader: "أَلْعَابٌ تَعْلِيمِيَّةٌ",
  },
  {
    key: "arabic",
    path: "/kids/arabic",
    titleKey: "kids.learnArabic",
    descriptionKey: "kids.learnArabicDesc",
    badgeKey: "kids.letters",
    color: "bg-primary",
    icon: <BookOpen className="w-6 h-6" />,
    arabicHeader: "تَعَلَّمْ الْحُرُوفَ",
  },
  {
    key: "duas",
    path: "/kids/duas",
    titleKey: "kids.duaAdhkar",
    descriptionKey: "kids.duaAdhkarDesc",
    badgeKey: "kids.duas",
    color: "bg-accent",
    icon: <Sparkles className="w-6 h-6" />,
    arabicHeader: "الأَدْعِيَةُ وَالأَذْكَارُ",
  },
];

export function getKidsActivity(key: string): KidsActivityMeta | undefined {
  return KIDS_ACTIVITIES.find((a) => a.key === key);
}
