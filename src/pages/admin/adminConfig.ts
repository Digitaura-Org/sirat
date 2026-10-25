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
}

export interface CollectionConfig {
  name: CollectionName;
  label: string;
  description: string;
  titleKey: string;
  fields: FieldConfig[];
}

export const COLLECTIONS: CollectionConfig[] = [
  {
    name: "scholars",
    label: "Scholars",
    description: "Islamic scholars shown on the Scholars page",
    titleKey: "name",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "arabic", label: "Arabic Name", type: "text", dir: "rtl" },
      { key: "title", label: "Title", type: "text" },
      { key: "era", label: "Era", type: "text" },
      { key: "bio", label: "Biography", type: "textarea" },
      { key: "contributions", label: "Contributions (comma-separated)", type: "tags" },
    ],
  },
  {
    name: "blogPosts",
    label: "Blog Posts",
    description: "Articles on the Blog page",
    titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "excerpt", label: "Excerpt", type: "textarea" },
      { key: "body", label: "Body", type: "textarea" },
      { key: "category", label: "Category", type: "text" },
      { key: "date", label: "Date", type: "text" },
      { key: "readTime", label: "Read Time", type: "text" },
    ],
  },
  {
    name: "books",
    label: "Books",
    description: "Islamic books library",
    titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "titleAr", label: "Title (Arabic)", type: "text", dir: "rtl" },
      { key: "author", label: "Author", type: "text" },
      { key: "authorAr", label: "Author (Arabic)", type: "text", dir: "rtl" },
      { key: "category", label: "Category", type: "text" },
      { key: "categoryAr", label: "Category (Arabic)", type: "text", dir: "rtl" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "descriptionAr", label: "Description (Arabic)", type: "textarea", dir: "rtl" },
      { key: "pages", label: "Pages", type: "number" },
      { key: "language", label: "Language", type: "text" },
      { key: "pdfUrl", label: "PDF URL", type: "text" },
      { key: "coverColor", label: "Cover Gradient Class", type: "text" },
    ],
  },
  {
    name: "videos",
    label: "Animations / Videos",
    description: "Videos on the Animations page",
    titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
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
      },
      { key: "duration", label: "Duration", type: "text" },
      { key: "views", label: "Views", type: "text" },
      { key: "thumbnail", label: "Thumbnail URL", type: "text" },
      { key: "featured", label: "Featured", type: "checkbox" },
    ],
  },
  {
    name: "adhkar",
    label: "Adhkar",
    description: "Morning, evening, and situational remembrances",
    titleKey: "translation",
    fields: [
      {
        key: "category",
        label: "Category",
        type: "select",
        options: ["morning", "evening", "situational"],
        required: true,
      },
      { key: "arabic", label: "Arabic", type: "textarea", dir: "rtl", required: true },
      { key: "transliteration", label: "Transliteration", type: "text" },
      { key: "translation", label: "Translation", type: "textarea" },
      { key: "repeat", label: "Repeat Count", type: "number" },
      { key: "reference", label: "Reference", type: "text" },
    ],
  },
  {
    name: "dailyKnowledge",
    label: "Daily Knowledge",
    description: "Homepage daily knowledge cards",
    titleKey: "text",
    fields: [
      { key: "category", label: "Category", type: "text" },
      { key: "text", label: "Text", type: "textarea", required: true },
      { key: "arabic", label: "Arabic", type: "textarea", dir: "rtl" },
      { key: "source", label: "Source", type: "text" },
    ],
  },
  {
    name: "islamicEvents",
    label: "Hijri Events",
    description: "Important dates on the Hijri calendar",
    titleKey: "name",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "nameAr", label: "Name (Arabic)", type: "text", dir: "rtl" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "month", label: "Hijri Month (1-12)", type: "number", required: true },
      { key: "day", label: "Day", type: "number", required: true },
      { key: "color", label: "Color Class", type: "text" },
    ],
  },
  {
    name: "tasbihPresets",
    label: "Tasbih Presets",
    description: "Dhikr presets for the digital tasbih",
    titleKey: "transliteration",
    fields: [
      { key: "arabic", label: "Arabic", type: "text", dir: "rtl", required: true },
      { key: "transliteration", label: "Transliteration", type: "text" },
      { key: "translation", label: "Translation", type: "text" },
      { key: "defaultTarget", label: "Default Target", type: "number" },
    ],
  },
  {
    name: "forumPosts",
    label: "Forum",
    description: "Questions and discussions on the Forum page",
    titleKey: "title",
    fields: [
      { key: "title", label: "Title (English)", type: "text", required: true },
      { key: "titleAr", label: "Title (Arabic)", type: "text", dir: "rtl" },
      { key: "body", label: "Body (English)", type: "textarea", required: true },
      { key: "bodyAr", label: "Body (Arabic)", type: "textarea", dir: "rtl" },
      {
        key: "category",
        label: "Category",
        type: "select",
        options: ["fiqh", "aqeedah", "tafsir", "hadith", "seerah", "general"],
        required: true,
      },
      { key: "tags", label: "Tags (comma-separated)", type: "tags" },
      { key: "author", label: "Author (English)", type: "text" },
      { key: "authorAr", label: "Author (Arabic)", type: "text", dir: "rtl" },
      { key: "date", label: "Date", type: "text" },
      { key: "upvotes", label: "Upvotes", type: "number" },
      { key: "answers", label: "Answers", type: "answers" },
    ],
  },
];

export function getCollectionConfig(name: string) {
  return COLLECTIONS.find((c) => c.name === name);
}
