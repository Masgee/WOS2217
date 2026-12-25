/**
 * Lightweight in-memory TTL cache on globalThis so repeated navigations
 * (especially in `next dev` and warm serverless instances) skip Neon/API round-trips.
 */
type Entry = { expiresAt: number; value: unknown };

const g = globalThis as unknown as { __wosMemCache?: Map<string, Entry> };
const store = (g.__wosMemCache ??= new Map<string, Entry>());

export async function cached<T>(key: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = store.get(key);
  if (hit && hit.expiresAt > now) return hit.value as T;

  const value = await loader();
  store.set(key, { value, expiresAt: now + ttlSeconds * 1000 });
  return value;
}

export function clearWosCache(prefix?: string) {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}
