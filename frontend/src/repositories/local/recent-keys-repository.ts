import { storage } from "@/src/utils/storage";

import { STORAGE_KEYS } from "./keys";
import { RecentKeysRepository } from "../types";

export class LocalRecentKeysRepository implements RecentKeysRepository {
  async list(): Promise<string[]> {
    const raw = await storage.getItem<string>(STORAGE_KEYS.recent, "");
    if (!raw) return [];
    try {
      return JSON.parse(raw) as string[];
    } catch {
      return [];
    }
  }

  async push(keys: string[], limit: number): Promise<void> {
    if (keys.length === 0) return;
    const current = await this.list();
    const merged: string[] = [];
    const seen = new Set<string>();
    for (const k of [...keys, ...current]) {
      if (!seen.has(k)) {
        seen.add(k);
        merged.push(k);
      }
      if (merged.length >= limit) break;
    }
    await storage.setItem(STORAGE_KEYS.recent, JSON.stringify(merged));
  }
}
