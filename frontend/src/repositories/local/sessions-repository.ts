import { SessionResult } from "@/src/types";
import { storage } from "@/src/utils/storage";

import { STORAGE_KEYS } from "./keys";
import { SessionsRepository } from "../types";

const MAX_SESSIONS = 100;

export class LocalSessionsRepository implements SessionsRepository {
  async list(): Promise<SessionResult[]> {
    const raw = await storage.getItem<string>(STORAGE_KEYS.sessions, "");
    if (!raw) return [];
    try {
      return JSON.parse(raw) as SessionResult[];
    } catch {
      return [];
    }
  }

  async add(session: SessionResult): Promise<void> {
    const list = await this.list();
    list.unshift(session);
    const trimmed = list.slice(0, MAX_SESSIONS);
    await storage.setItem(STORAGE_KEYS.sessions, JSON.stringify(trimmed));
    await storage.setItem(STORAGE_KEYS.lastSession, JSON.stringify(session));
  }

  async last(): Promise<SessionResult | null> {
    const raw = await storage.getItem<string>(STORAGE_KEYS.lastSession, "");
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SessionResult;
    } catch {
      return null;
    }
  }
}
