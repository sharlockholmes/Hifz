import { isEnabled } from "@/src/config/feature-flags";

import { CloudSyncService } from "./types";

/**
 * Stub Cloud Sync service. Real impl will push/pull local repositories to
 * a remote backend behind account-based authentication. Guarded by
 * `cloudSyncEnabled` and `accountsEnabled`.
 */
class StubCloudSyncService implements CloudSyncService {
  isReady(): boolean {
    return isEnabled("cloudSyncEnabled");
  }

  async isSignedIn(): Promise<boolean> {
    return false;
  }

  async push(): Promise<void> {
    if (!this.isReady()) return;
    // TODO: iterate repositories, upload deltas
  }

  async pull(): Promise<void> {
    if (!this.isReady()) return;
    // TODO: fetch remote state, reconcile, write into local repos
  }
}

export const cloudSyncService: CloudSyncService = new StubCloudSyncService();
