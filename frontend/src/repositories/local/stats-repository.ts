import { DailyStats } from "@/src/types";
import { storage } from "@/src/utils/storage";

import { STORAGE_KEYS } from "./keys";
import { DailyStatsRepository } from "../types";

export class LocalDailyStatsRepository implements DailyStatsRepository {
  async loadAll(): Promise<DailyStats[]> {
    const raw = await storage.getItem<string>(STORAGE_KEYS.stats, "");
    if (!raw) return [];
    try {
      return JSON.parse(raw) as DailyStats[];
    } catch {
      return [];
    }
  }

  async saveAll(stats: DailyStats[]): Promise<void> {
    await storage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
  }

  async addAnswer(correct: boolean, todayKey: string): Promise<void> {
    const stats = await this.loadAll();
    let entry = stats.find((s) => s.date === todayKey);
    if (!entry) {
      entry = { date: todayKey, total: 0, correct: 0, wrong: 0 };
      stats.push(entry);
    }
    entry.total += 1;
    if (correct) entry.correct += 1;
    else entry.wrong += 1;
    await this.saveAll(stats);
  }
}
