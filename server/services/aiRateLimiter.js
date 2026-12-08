
const {
  getCacheClient,
  isRedisReady,
} = require('../config/redis');

const MAX_REQUESTS = Math.max(
  1,
  parseInt(process.env.AI_RATE_LIMIT_MAX, 10) || 10
);

const WINDOW_SECONDS = Math.max(
  1,
  parseInt(process.env.AI_RATE_LIMIT_WINDOW_SECONDS, 10) || 60
);

const memoryLimiter = new Map();

async function checkAiRateLimit(uid) {
  if (!uid) return false;

  // Prefer Redis when available.
  if (isRedisReady()) {
    try {
      const client = getCacheClient();
      const key = `ratelimit:ai:${uid}`;

      const current = await client.incr(key);

      if (current === 1) {
        await client.expire(key, WINDOW_SECONDS);
      }

      return current <= MAX_REQUESTS;
    } catch (err) {
      console.warn(
        'AI Redis rate limiter failed; using memory fallback:',
        err.message
      );
    }
  }

  return checkMemoryRateLimit(uid);
}

function checkMemoryRateLimit(uid) {
  const now = Date.now();
  const existing = memoryLimiter.get(uid);

  if (!existing || now >= existing.resetAt) {
    memoryLimiter.set(uid, {
      count: 1,
      resetAt: now + WINDOW_SECONDS * 1000,
    });

    return true;
  }

  if (existing.count >= MAX_REQUESTS) {
    return false;
  }

  existing.count += 1;

  return true;
}

module.exports = {
  checkAiRateLimit,
};
