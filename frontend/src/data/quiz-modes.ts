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

export const QUIZ_MODES: QuizModeMeta[] = [
  {
    key: "continue",
    title: "Ayet Devam Ettirme",
    shortTitle: "Ayet Devamı",
    description: "Ayetin başlangıcını gör, devamını seç",
    icon: "play-forward",
    span: 2,
    accent: "primary",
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
    key: "surah",
    title: "Sure Bulma",
    shortTitle: "Sure",
    description: "Ayetin suresini tespit et",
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
    accent: "surface",
  },
  {
    key: "page",
    title: "Sayfa Bulma",
    shortTitle: "Sayfa",
    description: "Ayetin sayfa numarasını bul",
    icon: "document-text",
    span: 1,
    accent: "surface",
  },
  {
    key: "similar",
    title: "Benzer Ayetler",
    shortTitle: "Müteşabih",
    description: "Karıştırılan ayetleri ayırt et",
    icon: "git-compare",
    span: 1,
    accent: "gold",
  },
];

export function getModeMeta(mode: QuizMode): QuizModeMeta {
  return QUIZ_MODES.find((m) => m.key === mode) || QUIZ_MODES[0];
}
