// This service handles rate limiting and caching. 
// It uses a local storage for now but is designed to work with Redis in the future.

class RedisService {
    constructor() {
        this.client = null; // In production: redis.createClient()
        this.fallbackStore = new Map();
        this.isReady = false;
    }

    async get(key) {
        if (this.isReady) return await this.client.get(key);
        return this.fallbackStore.get(key);
    }

    async set(key, value, expirySeconds = 60) {
        if (this.isReady) return await this.client.set(key, value, { EX: expirySeconds });
        this.fallbackStore.set(key, value);
        // Basic TTL simulation for fallback
        setTimeout(() => this.fallbackStore.delete(key), expirySeconds * 1000);
    }

    async increment(key, expirySeconds = 60) {
        let val = (await this.get(key)) || 0;
        val = parseInt(val) + 1;
        await this.set(key, val, expirySeconds);
        return val;
    }
}

module.exports = new RedisService();
