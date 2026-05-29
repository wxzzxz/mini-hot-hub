const cache = new Map();
const timers = new Map();

export function getDefaultTtlSec() {
  const ttl = Number.parseInt(process.env.CACHE_TTL ?? "600", 10);
  return Number.isFinite(ttl) && ttl > 0 ? ttl : 600;
}

function deleteCache(key) {
  cache.delete(key);

  const timer = timers.get(key);
  if (timer) {
    clearTimeout(timer);
    timers.delete(key);
  }
}

export function getCache(key) {
  const entry = cache.get(key);

  if (!entry) {
    return undefined;
  }

  if (Date.now() >= entry.expiresAt) {
    deleteCache(key);
    return undefined;
  }

  return entry.data;
}

export function setCache(key, data, ttlSec = getDefaultTtlSec()) {
  const ttlMs = Math.max(1, ttlSec) * 1000;
  const expiresAt = Date.now() + ttlMs;

  deleteCache(key);
  cache.set(key, {
    data,
    expiresAt
  });

  const timer = setTimeout(() => {
    deleteCache(key);
  }, ttlMs);

  if (typeof timer.unref === "function") {
    timer.unref();
  }

  timers.set(key, timer);
  return data;
}
