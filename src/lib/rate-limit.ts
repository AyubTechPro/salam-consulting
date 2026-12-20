export interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface MemoryBucket {
  timestamps: number[];
}

const memoryStore = new Map<string, MemoryBucket>();
const MAX_STORE_KEYS = 10_000;

export function resetRateLimitStore(): void {
  memoryStore.clear();
}

export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  return 'unknown';
}

function checkMemoryRateLimit(
  key: string,
  { limit, windowMs }: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;

  if (memoryStore.size >= MAX_STORE_KEYS && !memoryStore.has(key)) {
    for (const [k, bucket] of memoryStore.entries()) {
      const active = bucket.timestamps.filter((t) => t > cutoff);
      if (active.length === 0) {
        memoryStore.delete(k);
      } else {
        bucket.timestamps = active;
      }
    }
    if (memoryStore.size >= MAX_STORE_KEYS) {
      const oldestKey = memoryStore.keys().next().value;
      if (oldestKey) memoryStore.delete(oldestKey);
    }
  }

  const bucket = memoryStore.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= limit) {
    const oldestInWindow = bucket.timestamps[0] ?? now;
    const retryAfterMs = Math.max(1000, oldestInWindow + windowMs - now);
    memoryStore.set(key, bucket);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  bucket.timestamps.push(now);
  memoryStore.set(key, bucket);

  return {
    allowed: true,
    remaining: Math.max(0, limit - bucket.timestamps.length),
    retryAfterSeconds: 0,
  };
}

async function checkUpstashRateLimit(
  key: string,
  { limit, windowMs }: RateLimitOptions
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  try {
    const redisKey = `rl:${key}`;
    const response = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', redisKey],
        ['PTTL', redisKey],
      ]),
    });

    if (!response.ok) return null;
    const results = (await response.json()) as Array<{ result?: number }>;
    const count = Number(results[0]?.result ?? 0);
    let pttl = Number(results[1]?.result ?? -1);

    if (count === 1 || pttl < 0) {
      await fetch(`${url.replace(/\/$/, '')}/pexpire/${encodeURIComponent(redisKey)}/${windowMs}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      pttl = windowMs;
    }

    if (count > limit) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil(pttl / 1000)),
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, limit - count),
      retryAfterSeconds: 0,
    };
  } catch {
    return null;
  }
}

export async function checkRateLimit(
  key: string,
  options: RateLimitOptions
): Promise<RateLimitResult> {
  const upstashResult = await checkUpstashRateLimit(key, options);
  if (upstashResult) return upstashResult;
  return checkMemoryRateLimit(key, options);
}
