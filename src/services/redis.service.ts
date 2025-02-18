import * as redis from 'redis';

const REDIS_CLIENT_URI = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

export class RedisService {
  public redisClient: redis.RedisClientType;
  static _sharedInstance: RedisService = null;

  static getInstance() {
    if (!RedisService._sharedInstance) {
      RedisService._sharedInstance = new RedisService();
    }

    return RedisService._sharedInstance;
  }

  constructor() {
    this.redisClient = redis.createClient({ url: REDIS_CLIENT_URI });
    this.redisClient.connect();
  }

  public async clean() {
    try {
      await this.redisClient.flushAll();
    } catch (error) {
      throw error;
    }
  }

  public async setValue(key: string, value: any, expire = 0): Promise<void> {
    await this.redisClient.set(key, JSON.stringify(value), { EX: expire });
  }

  public async getValue(key: string) {
    const value = await this.redisClient.get(key);
    return JSON.parse(value);
  }

  public async cleanValue(key: string) {
    let keys = [key];
    if (key?.endsWith(':')) {
      keys = await this.redisClient.keys(key + '*');
    }
    if (keys?.length) {
      await this.redisClient.del(keys || []);
    }
    return true;
  }
}
