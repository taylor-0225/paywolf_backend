import { Inject, Injectable } from "@nestjs/common";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";

@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async getCachedValue(key: string) {
    return this.cacheManager.get(key);
  }

  async setCacheValue(key: string, value: any, ttl?: number) {
    if (ttl) {
      return this.cacheManager.set(key, value, ttl);
    }
    return this.cacheManager.set(key, value);
  }

  async reset() {
    return this.cacheManager.reset();
  }

  async deleteCachedValue(key: string) {
    return this.cacheManager.del(key);
  }
}
