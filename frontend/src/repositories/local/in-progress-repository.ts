import { InProgressSession } from "@/src/types";
import { storage } from "@/src/utils/storage";

import { STORAGE_KEYS } from "./keys";
import { InProgressRepository } from "../types";

export class LocalInProgressRepository implements InProgressRepository {
  async load(): Promise<InProgressSession | null> {
    const raw = await storage.getItem<string>(STORAGE_KEYS.inProgress, "");
    if (!raw) return null;
    try {
      return JSON.parse(raw) as InProgressSession;
    } catch {
      return null;
    }
  }

  async save(session: InProgressSession): Promise<void> {
    await storage.setItem(STORAGE_KEYS.inProgress, JSON.stringify(session));
  }

  async clear(): Promise<void> {
    await storage.removeItem(STORAGE_KEYS.inProgress);
  }
}
