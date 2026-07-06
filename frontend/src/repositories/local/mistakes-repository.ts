import { Answer } from "@/src/types";
import { storage } from "@/src/utils/storage";

import { STORAGE_KEYS } from "./keys";
import { MistakesRepository } from "../types";

const MAX_MISTAKES = 500;

function mistakeKey(m: Answer): string {
  return `${m.mode}:${m.ayahId}:${m.prompt}`;
}

export class LocalMistakesRepository implements MistakesRepository {
  async list(): Promise<Answer[]> {
    const raw = await storage.getItem<string>(STORAGE_KEYS.mistakes, "");
    if (!raw) return [];
    try {
      return JSON.parse(raw) as Answer[];
    } catch {
      return [];
    }
  }

  async add(answer: Answer): Promise<void> {
    const list = await this.list();
    const key = mistakeKey(answer);
    const filtered = list.filter((m) => mistakeKey(m) !== key);
    filtered.unshift(answer);
    await storage.setItem(STORAGE_KEYS.mistakes, JSON.stringify(filtered.slice(0, MAX_MISTAKES)));
  }

  async remove(answer: Answer): Promise<void> {
    const list = await this.list();
    const key = mistakeKey(answer);
    const filtered = list.filter((m) => mistakeKey(m) !== key);
    await storage.setItem(STORAGE_KEYS.mistakes, JSON.stringify(filtered));
  }
}
