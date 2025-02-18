import { TwitterApiCachePluginRedis } from '@twitter-api-v2/plugin-cache-redis';
import { TwitterApi } from 'twitter-api-v2';

import { Env } from '_app/config';

import { RedisService } from './redis.service';

export class TwitterService {
  static _sharedInstance: TwitterService = null;
  private twitterClient: TwitterApi;

  static getInstance() {
    if (!TwitterService._sharedInstance) {
      TwitterService._sharedInstance = new TwitterService();
    }
    return TwitterService._sharedInstance;
  }

  constructor() {
    const redisInstance = RedisService.getInstance().redisClient;
    this.twitterClient = new TwitterApi(Env.TWITTER_BEARER_TOKEN, {
      plugins: [new TwitterApiCachePluginRedis(redisInstance, { ttl: 1000 * 60 * 10 })], // 10 mins cache
    });
  }

  public async getUserIdByName(username: string) {
    const res = await this.twitterClient.v2.userByUsername(username);
    if (res?.errors) {
      return null;
    }
    return res?.data.id;
  }

  public async getTweetsById(username: string, limit: number, nextPageToken: string): Promise<any> {
    const twitterLimit = limit < 10 ? 10 : limit > 100 ? 100 : limit;
    const id = await this.getUserIdByName(username.startsWith('@') ? username.substring(1) : username);
    const res = await this.twitterClient.v2.userTimeline(id, {
      max_results: twitterLimit,
      'tweet.fields': ['created_at', 'attachments', 'entities', 'public_metrics'],
      'media.fields': ['url', 'preview_image_url'],
      'user.fields': ['username', 'url', 'profile_image_url', 'verified', 'description'],
      expansions: ['author_id'],
      pagination_token: nextPageToken,
    });
    return res.data;
  }
}
