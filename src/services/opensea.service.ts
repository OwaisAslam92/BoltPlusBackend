import axios from 'axios';

import { REDIS_KEYS } from '_app/config';

import { RedisService } from './redis.service';

const OPENSEA_BASE_ENDPOINT = 'https://api.opensea.io/api/v1';

export class OpenseaService {
  static _sharedInstance: OpenseaService = null;
  private redisInstance: RedisService = RedisService.getInstance();

  constructor() {
    this.redisInstance = RedisService.getInstance();
  }

  static getInstance() {
    if (!OpenseaService._sharedInstance) {
      OpenseaService._sharedInstance = new OpenseaService();
    }
    return OpenseaService._sharedInstance;
  }

  public async getCollectionBySlug(slug: string) {
    try {
      const redisKey = REDIS_KEYS.OPENSEA + slug;
      const cached = await this.redisInstance.getValue(redisKey);
      if (cached) {
        return cached;
      }
      const { data }: any = await axios.get(`${OPENSEA_BASE_ENDPOINT}/collection/${slug}`);
      this.redisInstance.setValue(redisKey, data, 60 * 60 * 24);
      return data;
    } catch (error) {
      throw error;
    }
  }
}
