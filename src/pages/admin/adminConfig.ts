import { CollectionName } from "@/lib/api";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "tags"
  | "checkbox"
  | "json"
  | "answers";

export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  required?: boolean;
  dir?: "rtl" | "ltr";
  /** Visual group in the edit form */
  group?: "en" | "ar" | "meta";
}

export interface ListFieldPair {
  en: string;
  ar?: string;
}

export interface CollectionListConfig {
  title: ListFieldPair;
  subtitle?: ListFieldPair;
  description?: ListFieldPair;
  badge?: ListFieldPair;
  imageKey?: string;
  metaKeys?: string[];
}

export interface CollectionConfig {
  name: CollectionName;
  label: string;
  description: string;
  titleKey: string;
  list: CollectionListConfig;
  fields: FieldConfig[];
}

export const COLLECTIONS: CollectionConfig[] = [
  {
    name: "scholars",
    label: "Scholars",
    description: "Islamic scholars shown on the Scholars page",
    titleKey: "name",
    list: {
      title: { en: "name", ar: "arabic" },
      subtitle: { en: "title", ar: "titleAr" },
      description: { en: "bio", ar: "bioAr" },
      badge: { en: "era", ar: "eraAr" },
      metaKeys: ["contributions"],
    },
    fields: [
      { key: "name", label: "Name (English)", type: "text", required: true, group: "en" },
      { key: "title", label: "Title (English)", type: "text", group: "en" },
      { key: "era", label: "Era (English)", type: "text", group: "en" },
      { key: "bio", label: "Biography (English)", type: "textarea", group: "en" },
      { key: "contributions", label: "Contributions (comma-separated)", type: "tags", group: "en" },
      { key: "arabic", label: "Name (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "titleAr", label: "Title (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "eraAr", label: "Era (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "bioAr", label: "Biography (Arabic)", type: "textarea", dir: "rtl", group: "ar" },
      {
        key: "contributionsAr",
        label: "Contributions Arabic (comma-separated)",
        type: "tags",
        dir: "rtl",
        group: "ar",
      },
    ],
  },
  {
    name: "blogPosts",
    label: "Blog Posts",
    description: "Articles on the Blog page",
    titleKey: "title",
    list: {
      title: { en: "title", ar: "titleAr" },
      description: { en: "excerpt", ar: "excerptAr" },
      badge: { en: "category", ar: "categoryAr" },
      metaKeys: ["date", "readTime"],
    },
    fields: [
      { key: "title", label: "Title (English)", type: "text", required: true, group: "en" },
      { key: "excerpt", label: "Excerpt (English)", type: "textarea", group: "en" },
      { key: "body", label: "Body (English)", type: "textarea", group: "en" },
      { key: "category", label: "Category (English)", type: "text", group: "en" },
      { key: "titleAr", label: "Title (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "excerptAr", label: "Excerpt (Arabic)", type: "textarea", dir: "rtl", group: "ar" },
      { key: "bodyAr", label: "Body (Arabic)", type: "textarea", dir: "rtl", group: "ar" },
      { key: "categoryAr", label: "Category (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "date", label: "Date", type: "text", group: "meta" },
      { key: "readTime", label: "Read Time", type: "text", group: "meta" },
    ],
  },
  {
    name: "books",
    label: "Books",
    description: "Islamic books library",
    titleKey: "title",
    list: {
      title: { en: "title", ar: "titleAr" },
      subtitle: { en: "author", ar: "authorAr" },
      description: { en: "description", ar: "descriptionAr" },
      badge: { en: "category", ar: "categoryAr" },
      metaKeys: ["pages", "language"],
    },
    fields: [
      { key: "title", label: "Title (English)", type: "text", required: true, group: "en" },
      { key: "author", label: "Author (English)", type: "text", group: "en" },
      { key: "category", label: "Category (English)", type: "text", group: "en" },
      { key: "description", label: "Description (English)", type: "textarea", group: "en" },
      { key: "titleAr", label: "Title (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "authorAr", label: "Author (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "categoryAr", label: "Category (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "descriptionAr", label: "Description (Arabic)", type: "textarea", dir: "rtl", group: "ar" },
      { key: "pages", label: "Pages", type: "number", group: "meta" },
      { key: "language", label: "Language", type: "text", group: "meta" },
      { key: "pdfUrl", label: "PDF URL", type: "text", group: "meta" },
      { key: "coverColor", label: "Cover Gradient Class", type: "text", group: "meta" },
    ],
  },
  {
    name: "videos",
    label: "Animations / Videos",
    description: "Videos on the Animations page",
    titleKey: "title",
    list: {
      title: { en: "title", ar: "titleAr" },
      badge: { en: "category", ar: "categoryAr" },
      imageKey: "thumbnail",
      metaKeys: ["duration", "views", "featured"],
    },
    fields: [
      { key: "title", label: "Title (English)", type: "text", required: true, group: "en" },
      {
        key: "category",
        label: "Category",
        type: "select",
        options: [
          "Prophet Stories",
          "Companions",
          "Quran Stories",
          "Islamic History",
          "Kids Nasheed",
          "Daily Lessons",
        ],
        group: "en",
      },
      { key: "titleAr", label: "Title (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "categoryAr", label: "Category (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "duration", label: "Duration", type: "text", group: "meta" },
      { key: "views", label: "Views", type: "text", group: "meta" },
      { key: "thumbnail", label: "Thumbnail URL", type: "text", group: "meta" },
      { key: "featured", label: "Featured", type: "checkbox", group: "meta" },
    ],
  },
  {
    name: "adhkar",
    label: "Adhkar",
    description: "Morning, evening, and situational remembrances",
    titleKey: "translation",
    list: {
      title: { en: "translation", ar: "arabic" },
      subtitle: { en: "transliteration", ar: "transliteration" },
      description: { en: "reference", ar: "reference" },
      badge: { en: "category", ar: "category" },
      metaKeys: ["repeat"],
    },
    fields: [
      {
        key: "category",
        label: "Category",
        type: "select",
        options: ["morning", "evening", "situational"],
        required: true,
        group: "meta",
      },
      { key: "arabic", label: "Arabic", type: "textarea", dir: "rtl", required: true, group: "ar" },
      { key: "transliteration", label: "Transliteration", type: "text", group: "en" },
      { key: "translation", label: "Translation (English)", type: "textarea", group: "en" },
      { key: "repeat", label: "Repeat Count", type: "number", group: "meta" },
      { key: "reference", label: "Reference", type: "text", group: "meta" },
    ],
  },
  {
    name: "dailyKnowledge",
    label: "Daily Knowledge",
    description: "Homepage daily knowledge cards",
    titleKey: "text",
    list: {
      title: { en: "text", ar: "arabic" },
      subtitle: { en: "source", ar: "source" },
      badge: { en: "category", ar: "categoryAr" },
    },
    fields: [
      { key: "category", label: "Category (English)", type: "text", group: "en" },
      { key: "text", label: "Text (English)", type: "textarea", required: true, group: "en" },
      { key: "categoryAr", label: "Category (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "arabic", label: "Arabic text", type: "textarea", dir: "rtl", group: "ar" },
      { key: "source", label: "Source", type: "text", group: "meta" },
    ],
  },
  {
    name: "islamicEvents",
    label: "Hijri Events",
    description: "Important dates on the Hijri calendar",
    titleKey: "name",
    list: {
      title: { en: "name", ar: "nameAr" },
      description: { en: "description", ar: "descriptionAr" },
      metaKeys: ["month", "day"],
    },
    fields: [
      { key: "name", label: "Name (English)", type: "text", required: true, group: "en" },
      { key: "description", label: "Description (English)", type: "textarea", group: "en" },
      { key: "nameAr", label: "Name (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "descriptionAr", label: "Description (Arabic)", type: "textarea", dir: "rtl", group: "ar" },
      { key: "month", label: "Hijri Month (1-12)", type: "number", required: true, group: "meta" },
      { key: "day", label: "Day", type: "number", required: true, group: "meta" },
      { key: "color", label: "Color Class", type: "text", group: "meta" },
    ],
  },
  {
    name: "tasbihPresets",
    label: "Tasbih Presets",
    description: "Dhikr presets for the digital tasbih",
    titleKey: "transliteration",
    list: {
      title: { en: "transliteration", ar: "arabic" },
      subtitle: { en: "translation", ar: "translation" },
      metaKeys: ["defaultTarget"],
    },
    fields: [
      { key: "arabic", label: "Arabic", type: "text", dir: "rtl", required: true, group: "ar" },
      { key: "transliteration", label: "Transliteration", type: "text", group: "en" },
      { key: "translation", label: "Translation (English)", type: "text", group: "en" },
      { key: "defaultTarget", label: "Default Target", type: "number", group: "meta" },
    ],
  },
  {
    name: "forumPosts",
    label: "Forum",
    description: "Questions and discussions on the Forum page",
    titleKey: "title",
    list: {
      title: { en: "title", ar: "titleAr" },
      subtitle: { en: "author", ar: "authorAr" },
      description: { en: "body", ar: "bodyAr" },
      badge: { en: "category", ar: "category" },
      metaKeys: ["date", "upvotes", "answers", "tags"],
    },
    fields: [
      { key: "title", label: "Title (English)", type: "text", required: true, group: "en" },
      { key: "body", label: "Body (English)", type: "textarea", required: true, group: "en" },
      { key: "author", label: "Author (English)", type: "text", group: "en" },
      { key: "titleAr", label: "Title (Arabic)", type: "text", dir: "rtl", group: "ar" },
      { key: "bodyAr", label: "Body (Arabic)", type: "textarea", dir: "rtl", group: "ar" },
      { key: "authorAr", label: "Author (Arabic)", type: "text", dir: "rtl", group: "ar" },
      {
        key: "category",
        label: "Category",
        type: "select",
        options: ["fiqh", "aqeedah", "tafsir", "hadith", "seerah", "general"],
        required: true,
        group: "meta",
      },
      { key: "tags", label: "Tags (comma-separated)", type: "tags", group: "meta" },
      { key: "date", label: "Date", type: "text", group: "meta" },
      { key: "upvotes", label: "Upvotes", type: "number", group: "meta" },
      { key: "answers", label: "Answers", type: "answers", group: "meta" },
    ],
  },
];

export function getCollectionConfig(name: string) {
  return COLLECTIONS.find((c) => c.name === name);
}
