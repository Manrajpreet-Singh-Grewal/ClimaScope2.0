import type { Request, Response, NextFunction } from 'express';

interface WindowEntry {
  timestamps: number[];
}

const stores = new Map<string, Map<string, WindowEntry>>();

export function checkRateLimit(
  bucket: string,
  key: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; retryAfterSec: number; remaining: number } {
  let bucketMap = stores.get(bucket);
  if (!bucketMap) {
    bucketMap = new Map<string, WindowEntry>();
    stores.set(bucket, bucketMap);
  }

  const now = Date.now();
  const cutoff = now - windowMs;
  const entry = bucketMap.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

  if (entry.timestamps.length >= maxRequests) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    bucketMap.set(key, entry);
    return { allowed: false, retryAfterSec, remaining: 0 };
  }

  entry.timestamps.push(now);
  bucketMap.set(key, entry);

  // Light housekeeping to avoid unbounded memory growth
  if (bucketMap.size > 1000) {
    for (const [k, v] of bucketMap.entries()) {
      const fresh = v.timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        bucketMap.delete(k);
      }
    }
  }

  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: Math.max(0, maxRequests - entry.timestamps.length),
  };
}

export function createRateLimitMiddleware(
  bucket: string,
  maxRequests: number,
  windowMs: number,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const forwarded = req.headers['x-forwarded-for'];
    const ip =
      typeof forwarded === 'string'
        ? forwarded.split(',')[0].trim()
        : req.ip || req.socket?.remoteAddress || 'unknown';

    const result = checkRateLimit(bucket, ip, maxRequests, windowMs);
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSec));
      res.status(429).json({
        code: 'RATE_LIMITED',
        message: `Too many requests in a short window. Please pause ${result.retryAfterSec} seconds and try again.`,
        retryAfterSec: result.retryAfterSec,
      });
      return;
    }

    next();
  };
}
