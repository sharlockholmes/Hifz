import { storage } from "@/src/utils/storage";

import { RESET_KEYS } from "./keys";
import { DataResetRepository } from "../types";

export class LocalDataResetRepository implements DataResetRepository {
  async resetAllProgress(): Promise<void> {
    for (const k of RESET_KEYS) {
      await storage.removeItem(k);
    }
  }
}
