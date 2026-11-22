import { useState, useEffect, useCallback, useRef } from 'react';
import { offlineStorage, QueuedMutation } from '../services/offlineStorage';
import { authFetch, getApiProjectId } from '../services/api';

export interface OfflineSyncState {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  lastSyncTime: number | null;
  syncNow: () => Promise<void>;
  enqueueAction: (mutation: Omit<QueuedMutation, 'id' | 'timestamp' | 'retryCount'>) => Promise<void>;
}

export function useOfflineSync(onDataSyncSuccess?: () => Promise<void> | void): OfflineSyncState {
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);

  const syncingRef = useRef(false);

  // Refresh pending count
  const refreshPendingCount = useCallback(async () => {
    try {
      const list = await offlineStorage.getQueuedMutations();
      setPendingCount(list.length);
    } catch {
      setPendingCount(0);
    }
  }, []);

  // Sync all queued mutations to server
  const syncNow = useCallback(async () => {
    if (syncingRef.current) return;
    if (!navigator.onLine) {
      console.log('[OfflineSync] Cannot sync while offline');
      return;
    }

    try {
      syncingRef.current = true;
      setIsSyncing(true);

      const queue = await offlineStorage.getQueuedMutations();
      if (queue.length === 0) {
        setIsSyncing(false);
        syncingRef.current = false;
        return;
      }

      console.log(`[OfflineSync] Syncing ${queue.length} pending mutations...`);

      for (const item of queue) {
        try {
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'X-Offline-Replay': 'true',
          };
          if (item.projectId) {
            headers['X-Project-Id'] = item.projectId;
          }

          const res = await authFetch(item.endpoint, {
            method: item.method,
            headers,
            body: item.body ? JSON.stringify(item.body) : undefined,
          });

          if (res.ok) {
            await offlineStorage.removeMutation(item.id);
          } else if (res.status === 401 || res.status === 403) {
            // Preserve mutation in queue until user re-authenticates or permissions update
            console.warn(`[OfflineSync] Auth/permission required for mutation ${item.id} (${res.status})`);
            break;
          } else if (res.status === 404 || res.status === 400) {
            // Unrecoverable client error, discard mutation to avoid permanent queue blocking
            console.warn(`[OfflineSync] Discarding invalid mutation ${item.id} (${res.status})`);
            await offlineStorage.removeMutation(item.id);
          } else {
            // Server error (500/503), stop and retry later
            console.warn(`[OfflineSync] Server error ${res.status} for mutation ${item.id}`);
            break;
          }
        } catch (err) {
          console.warn(`[OfflineSync] Network error while syncing mutation ${item.id}`, err);
          break; // Stop loop and retry when connection stabilizes
        }
      }

      await refreshPendingCount();
      setLastSyncTime(Date.now());

      if (onDataSyncSuccess) {
        await onDataSyncSuccess();
      }
    } finally {
      setIsSyncing(false);
      syncingRef.current = false;
    }
  }, [onDataSyncSuccess, refreshPendingCount]);

  // Enqueue an action when offline or when network request fails
  const enqueueAction = useCallback(
    async (mutation: Omit<QueuedMutation, 'id' | 'timestamp' | 'retryCount'>) => {
      const capturedProjectId = mutation.projectId ?? getApiProjectId() ?? undefined;
      await offlineStorage.enqueueMutation({
        ...mutation,
        projectId: capturedProjectId,
      });
      await refreshPendingCount();

      // If we are currently online, try to trigger sync immediately
      if (navigator.onLine) {
        syncNow();
      }
    },
    [refreshPendingCount, syncNow]
  );

  // Network event listeners
  useEffect(() => {
    const handleOnline = () => {
      console.log('[OfflineSync] Network status: ONLINE');
      setIsOnline(true);
      syncNow();
    };

    const handleOffline = () => {
      console.log('[OfflineSync] Network status: OFFLINE');
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    refreshPendingCount();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncNow, refreshPendingCount]);

  return {
    isOnline,
    isSyncing,
    pendingCount,
    lastSyncTime,
    syncNow,
    enqueueAction,
  };
}
