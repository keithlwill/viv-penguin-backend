// Tiny per-visitor rate limit: at most one request per `windowMs` per IP.
// Memory-only, so each Cloud Run instance keeps its own list — fine for this site.
module.exports = function rateLimit({ windowMs }) {
    const lastSeen = new Map();
    setInterval(() => {
        const cutoff = Date.now() - windowMs;
        for (const [ip, t] of lastSeen) if (t < cutoff) lastSeen.delete(ip);
    }, 60 * 1000).unref();

    return (req, res, next) => {
        const now = Date.now();
        const prev = lastSeen.get(req.ip);
        if (prev !== undefined && now - prev < windowMs) {
            res.set("Retry-After", String(Math.ceil((windowMs - (now - prev)) / 1000)));
            return res.status(429).send({ error: "slow down 🐧" });
        }
        lastSeen.set(req.ip, now);
        next();
    };
};
