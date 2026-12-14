export type SyncableCollection =
  | 'destinations'
  | 'restaurants'
  | 'hotels'
  | 'events'
  | 'crowd_reports'
  | 'reviews';

export interface CodeSyncResult {
  synced: boolean;
  files?: string[];
  error?: string;
}

export async function checkCodeSyncAvailable(): Promise<boolean> {
  try {
    const res = await fetch('/api/admin-sync-code', { method: 'GET' });
    if (!res.ok) return false;
    const data = (await res.json()) as { available?: boolean };
    return Boolean(data?.available);
  } catch {
    return false;
  }
}

export async function syncCollectionToCode<T>(
  collection: SyncableCollection,
  items: T[]
): Promise<CodeSyncResult> {
  try {
    const res = await fetch('/api/admin-sync-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collection, items }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      files?: string[];
      error?: string;
    };
    if (!res.ok || !data?.ok) {
      return {
        synced: false,
        error: data?.error || 'Code auto-sync endpoint unavailable.',
      };
    }
    return { synced: true, files: data.files || [] };
  } catch (err) {
    return {
      synced: false,
      error: err instanceof Error ? err.message : 'Code auto-sync unavailable.',
    };
  }
}

export async function syncAllCollectionsToCode(
  collections: Partial<Record<SyncableCollection, unknown[]>>
): Promise<CodeSyncResult> {
  try {
    const res = await fetch('/api/admin-sync-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collections }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      files?: string[];
      error?: string;
    };
    if (!res.ok || !data?.ok) {
      return {
        synced: false,
        error: data?.error || 'Code auto-sync endpoint unavailable.',
      };
    }
    return { synced: true, files: data.files || [] };
  } catch (err) {
    return {
      synced: false,
      error: err instanceof Error ? err.message : 'Code auto-sync unavailable.',
    };
  }
}
