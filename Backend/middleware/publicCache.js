/**
 * Lightweight in-memory response cache for public read-heavy GET endpoints.
 * Automatically invalidates the route prefix cache on any successful mutation
 * (POST, PUT, PATCH, DELETE) so admin updates appear immediately.
 */

const cacheStore = new Map();
const DEFAULT_TTL_MS = 60 * 1000; // 60 seconds
const MAX_CACHE_ENTRIES = 250;

function invalidatePrefix(prefix) {
  for (const key of cacheStore.keys()) {
    if (key.startsWith(prefix)) {
      cacheStore.delete(key);
    }
  }
}

function publicCache(prefix, ttlMs = DEFAULT_TTL_MS) {
  return (req, res, next) => {
    // On any write request, invalidate cached GETs for this prefix once it succeeds
    if (req.method !== 'GET') {
      res.on('finish', () => {
        if (res.statusCode >= 200 && res.statusCode < 400) {
          invalidatePrefix(prefix);
        }
      });
      return next();
    }

    // Bypass cache for authenticated admin requests or explicit noCache
    if (req.headers.authorization || req.query.noCache) {
      return next();
    }

    const cacheKey = `${prefix}:${req.originalUrl}`;
    const cached = cacheStore.get(cacheKey);

    if (cached && Date.now() < cached.expiresAt) {
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
      res.setHeader('X-Cache', 'HIT');
      return res.status(cached.statusCode).json(cached.body);
    }

    if (cached) {
      cacheStore.delete(cacheKey);
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        if (cacheStore.size >= MAX_CACHE_ENTRIES) {
          const oldestKey = cacheStore.keys().next().value;
          if (oldestKey) cacheStore.delete(oldestKey);
        }
        cacheStore.set(cacheKey, {
          statusCode: res.statusCode,
          body,
          expiresAt: Date.now() + ttlMs,
        });
        res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
        res.setHeader('X-Cache', 'MISS');
      }
      return originalJson(body);
    };

    return next();
  };
}

module.exports = {
  publicCache,
  invalidatePrefix,
};
