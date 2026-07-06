import { AppSettings, DEFAULT_SETTINGS } from "@/src/types";
import { storage } from "@/src/utils/storage";

import { STORAGE_KEYS } from "./keys";
import { SettingsRepository } from "../types";

export class LocalSettingsRepository implements SettingsRepository {
  async load(): Promise<AppSettings> {
    const raw = await storage.getItem<string>(STORAGE_KEYS.settings, "");
    if (!raw) return DEFAULT_SETTINGS;
    try {
      return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  async save(settings: AppSettings): Promise<void> {
    await storage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }
}
