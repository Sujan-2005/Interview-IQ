const buckets = new Map();

/**
 * Lightweight in-memory sliding window rate limiter.
 */
export const createRateLimiter = ({ windowMs = 60_000, max = 30, message = "Too many requests. Please try again shortly." } = {}) => {
  return (req, res, next) => {
    const key = `${req.userId || req.ip}:${req.baseUrl}`;
    const now = Date.now();
    const cutoff = now - windowMs;

    const timestamps = (buckets.get(key) || []).filter((ts) => ts > cutoff);
    if (timestamps.length >= max) {
      return res.status(429).json({
        success: false,
        message,
        code: "RATE_LIMITED",
      });
    }

    timestamps.push(now);
    buckets.set(key, timestamps);

    // Periodic cleanup to avoid unbounded memory growth
    if (buckets.size > 5000) {
      for (const [k, list] of buckets.entries()) {
        if (!list.some((ts) => ts > cutoff)) {
          buckets.delete(k);
        }
      }
    }

    next();
  };
};
