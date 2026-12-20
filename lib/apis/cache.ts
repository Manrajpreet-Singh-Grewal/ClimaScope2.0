interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

export const TTL_MS = {
  CLIMATE_ARCHIVE: 24 * 60 * 60 * 1000, // 24 hours
  NASA_POWER: 6 * 60 * 60 * 1000, // 6 hours
  NOAA_SWPC: 5 * 60 * 1000, // 5 minutes
  NASA_EONET: 15 * 60 * 1000, // 15 minutes
  GEOCODE: 24 * 60 * 60 * 1000, // 24 hours
} as const;

export function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCached<T>(key: string, value: T, ttlMs: number): void {
  if (memoryCache.size > 500) {
    const now = Date.now();
    for (const [k, v] of memoryCache.entries()) {
      if (now > v.expiresAt) {
        memoryCache.delete(k);
      }
    }
  }
  memoryCache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}
