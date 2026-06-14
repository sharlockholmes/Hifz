import { QuizMode } from "@/src/types";

export interface QuizModeMeta {
  key: QuizMode;
  title: string;
  shortTitle: string;
  description: string;
  icon: string; // ionicons name
  span: 1 | 2; // bento grid span
  accent: "primary" | "gold" | "surface";
}

// Ordered by Hifz exam preparation priority per user request:
// Sayfa Başı, Sayfa Sonu, Sure Bulma, Cüz Bulma → emphasized.
export const QUIZ_MODES: QuizModeMeta[] = [
  {
    key: "page_start",
    title: "Sayfa Başı Bulma",
    shortTitle: "Sayfa Başı",
    description: "Sayfanın ilk ayetini tespit et",
    icon: "arrow-up-circle",
    span: 2,
    accent: "primary",
  },
  {
    key: "page_end",
    title: "Sayfa Sonu Bulma",
    shortTitle: "Sayfa Sonu",
    description: "Sayfanın son ayetini tespit et",
    icon: "arrow-down-circle",
    span: 2,
    accent: "primary",
  },
  {
    key: "surah",
    title: "Sure Bulma",
    shortTitle: "Sure",
    description: "Ayetin suresini bul",
    icon: "book",
    span: 1,
    accent: "gold",
  },
  {
    key: "juz",
    title: "Cüz Bulma",
    shortTitle: "Cüz",
    description: "Ayetin cüzünü belirle",
    icon: "library",
    span: 1,
    accent: "gold",
  },
  {
    key: "continue",
    title: "Ayet Devam Ettirme",
    shortTitle: "Ayet Devamı",
    description: "Ayetin devamını seç",
    icon: "play-forward",
    span: 1,
    accent: "surface",
  },
  {
    key: "previous",
    title: "Önceki Ayet",
    shortTitle: "Önceki Ayet",
    description: "Ayetin öncesini bul",
    icon: "arrow-back-circle",
    span: 1,
    accent: "surface",
  },
  {
    key: "next",
    title: "Sonraki Ayet",
    shortTitle: "Sonraki Ayet",
    description: "Ayetin devamını bul",
    icon: "arrow-forward-circle",
    span: 1,
    accent: "surface",
  },
  {
    key: "similar",
    title: "Benzer Ayetler",
    shortTitle: "Müteşabih",
    description: "İki benzer ayetin yerini ayırt et",
    icon: "git-compare",
    span: 1,
    accent: "surface",
  },
];

export function getModeMeta(mode: QuizMode): QuizModeMeta {
  return QUIZ_MODES.find((m) => m.key === mode) || QUIZ_MODES[0];
}
