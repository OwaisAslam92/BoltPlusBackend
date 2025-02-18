import axios from 'axios';

import { Env } from '_app/config';
import { BaseService } from '_app/interfaces/baseService.interface';
import { SettingsModel, SubCategoryModel } from '_app/models';

import { TagService } from './tag.service';

import _ = require('lodash');

const authClient = axios.create({
  baseURL: 'https://id.twitch.tv',
});
const apiClient = axios.create({ baseURL: 'https://api.igdb.com/v4' });

const gameCategoryId = '65aac4220ea3225e7d08ec44';
export class IGDBService extends BaseService {
  static _sharedInstance: IGDBService = null;
  public igdbSettings: any;
  private tagService = TagService.getInstance();

  constructor() {
    super('igdb-service');
  }

  public static get Instance() {
    if (!IGDBService._sharedInstance) {
      IGDBService._sharedInstance = new IGDBService();
    }
    return IGDBService._sharedInstance;
  }

  public async syncTwichAuthToken() {
    try {
      this.igdbSettings = (await SettingsModel.findOne({}))?.toJSON()?.igdb;

      if (this.igdbSettings && this.igdbSettings.expires_in * 1000 > Date.now()) {
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${this.igdbSettings.access_token}`;
        apiClient.defaults.headers.common['Client-ID'] = Env.TWITCH_CLIENT_ID;
        return this.igdbSettings;
      }

      const { data }: any = await authClient.post(
        `/oauth2/token?client_id=${Env.TWITCH_CLIENT_ID}&client_secret=${Env.TWITCH_CLIENT_SECRET}&grant_type=client_credentials`,
      );
      const newSettings = {
        ...data,
        expires_in: Date.now() / 1000 + data.expires_in,
        offset: this.igdbSettings?.offset || 0,
      };
      await SettingsModel.findOneAndUpdate(
        {},
        { $set: { 'igdb.access_token': newSettings.access_token, 'igdb.expires_in': newSettings.expires_in } },
        { upsert: true },
      );

      this.igdbSettings = newSettings;

      apiClient.defaults.headers.common['Authorization'] = `Bearer ${this.igdbSettings.access_token}`;
      apiClient.defaults.headers.common['Client-ID'] = Env.TWITCH_CLIENT_ID;

      return data;
    } catch (error) {
      this.logger.error(error);
      return null;
    }
  }

  public async syncGames() {
    await this.syncTwichAuthToken();

    const { data }: any = await apiClient.post(
      '/games',
      `
      fields name,created_at,slug,genres.name,summary,cover.image_id,url;
      sort id asc;
      where id > ${this?.igdbSettings?.offset || 0};
      limit ${500};
      `,
    );

    let newTags: string[] = [];
    data?.forEach((item: any) => {
      const tags = item?.genres?.map((tag: any) => tag.name?.trim()) || [];
      newTags = [...newTags, ...tags];
    });

    newTags = _.sortedUniq(newTags).filter((item) => !!item?.trim());
    await this.tagService.syncTags(newTags);

    try {
      await SubCategoryModel.insertMany(
        data.map((item: any) => ({
          category: gameCategoryId,
          name: item.name,
          slug: item.slug,
          description: item.summary,
          tags: item?.genres?.map((tag: any) => tag.name),
          status: 'active',
          icon: item?.cover?.image_id
            ? `https://images.igdb.com/igdb/image/upload/t_thumb/${item?.cover?.image_id}.jpg`
            : 'https://cdn.boltplus.tv/assets/categories/default/icon_no.png',
          thumbnails: {
            landscape: item?.cover?.image_id
              ? `https://images.igdb.com/igdb/image/upload/t_screenshot_big/${item?.cover?.image_id}.jpg`
              : 'https://cdn.boltplus.tv/assets/categories/default/thumbnail_no_landscape.png',
            portrait: item?.cover?.image_id
              ? `https://images.igdb.com/igdb/image/upload/t_720p/${item?.cover?.image_id}.jpg`
              : 'https://cdn.boltplus.tv/assets/categories/default/thumbnail_no_portrait.png',
          },
        })),
        { ordered: false },
      );
    } catch (error) {
      console.log('--new categories--', error?.result?.nInserted);
    }

    this.igdbSettings.offset = data?.[data?.length - 1]?.id;
    await SettingsModel.findOneAndUpdate(
      {},
      {
        $set: {
          ...(this.igdbSettings.offset ? { 'igdb.offset': this.igdbSettings.offset } : {}),
          'igdb.lastSyncDate': new Date(),
          ...(data?.length ? { 'igdb.lastSyncCount': data.length || 0 } : {}),
        },
      },
    );
    return data;
  }

  public async fetchTopRatedGameCategories() {
    try {
      await this.syncTwichAuthToken();

      const { data }: any = await apiClient.post(
        '/games',
        `
        fields name,created_at,slug,genres.name,summary,cover.image_id,url;
        sort total_rating_count desc;
        limit ${20};
        `,
      );
      const topSlugs = data?.map((item: any) => item.slug);
      this.igdbSettings.topSlugs = topSlugs;
      await SettingsModel.findOneAndUpdate(
        {},
        {
          $set: {
            'igdb.topSlugs': topSlugs,
          },
        },
      );
      for (const slug of topSlugs.reverse()) {
        await SubCategoryModel.findOneAndUpdate({ slug }, { orderInParent: Date.now() });
      }
      return topSlugs;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }
}
