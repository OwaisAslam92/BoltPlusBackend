import * as Queue from 'bull';

import * as moment from 'moment';
import mongoose from 'mongoose';

import { Env, REDIS_KEYS, JOB_NAMES, IO_REDIS_CONFIG as redis } from '_app/config';
import { CDN_URL } from '_app/config/aws';
import { ChannelDto, VideoDto, VodDto } from '_app/dtos';
import { CHANNEL_SOURCE_TYPE, STATUS } from '_app/enums';
import { NotFoundException } from '_app/exceptions';
import { Channel, StreamRecord } from '_app/interfaces';
import { BoltPartialJobs } from '_app/jobs';
import {
  CategoryModel,
  SubCategoryModel,
  boltIdModel,
  channelCategoryModel,
  channelFollowModel,
  channelModel,
  streamRecordModel,
  trackModel,
  trendingChannelModel,
  videoModel,
  vodModel
} from '_app/models';
import { ChannelQuery, FACETS, getDugoutVideos } from '_app/utils';

import { AntmediaService } from './antmedia.service';
import { RedisService } from './redis.service';
import { TagService } from './tag.service';

export class ChannelService {
  public channel = channelModel;
  public channelFollow = channelFollowModel;
  public channelCategory = channelCategoryModel;
  public trendingChannel = trendingChannelModel;
  public track = trackModel;
  public video = videoModel;
  public vod = vodModel;
  public boltId = boltIdModel;
  public antmediaService = AntmediaService.getInstance();
  private tagService = TagService.getInstance();
  private redisService = RedisService.getInstance();

  static _sharedInstance: ChannelService = null;

  static getInstance() {
    if (!ChannelService._sharedInstance) {
      ChannelService._sharedInstance = new ChannelService();
    }
    return ChannelService._sharedInstance;
  }

  public async getChannel(channelId: string, product: string) {
    let channel;
    if (product === 'admin') {
      channel = (await this.channel.findById(channelId).populate('videos')).populate('vods');
    } else {
      const channels = await this.channel.aggregate(ChannelQuery(channelId), { allowDiskUse: true });
      channel = channels[0];
    }

    // Fake channel followers
    if (channel) {
      const number = moment(new Date(channel.createdAt)).unix();
      const fakeFollowers = (number % 2 === 1 ? number % 10000 : number % 100000) % 28000;
      channel.followers = fakeFollowers < 5000 ? fakeFollowers + 5000 : fakeFollowers;
    }
    return channel;
  }

  public async getChannelByChannelId(channelId: string | RegExp) {
    let channel;
    if (channelId instanceof String) {
      channel = await this.channel.findOne({ channelId });
    } else if (channelId instanceof RegExp) {
      channel = await this.channel.findOne({ channelId: { $regex: channelId } });
    }

    return channel;
  }

  public async createChannel(channelData: ChannelDto, creator: string = null) {
    const channel = await this.channel.create({
      creator,
      ...channelData,
      backupUrl: channelData.sourceUrl,
    });
    await this.boltId.updateOne(
      { originId: channel._id },
      {
        type: 'channel',
        originId: channel._id,
        url: channel.channelId,
      },
      { upsert: true },
    );
    if (
      channelData.sourceType === CHANNEL_SOURCE_TYPE.DUGOUT ||
      channelData.sourceType === CHANNEL_SOURCE_TYPE.LINEAR
    ) {
      this.channel.findByIdAndUpdate(channel._id, {
        url: `${CDN_URL.LINEAR_CHANNEL}/channels/${channel._id.toString()}/master.m3u8`,
      });
    }
    if(channelData.sourceType === CHANNEL_SOURCE_TYPE.VOD)
      {
        const firstVod:any = channel.vods[0];
        this.channel.findByIdAndUpdate(channel._id, {
          url: firstVod.hlsUrl,
        });
      }
  
    return channel;
  }

  public async updateChannel(channelId: string, channelData: ChannelDto) {
    const currentChannel = await this.channel.findById(channelId);

    if (
      channelData.sourceType === CHANNEL_SOURCE_TYPE.LINEAR ||
      channelData.sourceType === CHANNEL_SOURCE_TYPE.DUGOUT
    ) {
      channelData.url = `${CDN_URL.LINEAR_CHANNEL}/channels/${channelId}/master.m3u8`;
    }

    if(channelData.sourceType === CHANNEL_SOURCE_TYPE.VOD)
    {
      const firstVod:any = channelData.vods[0];
      const vodData = await this.vod.findOne({ _id:firstVod});
      if(vodData){
        channelData.url = ( vodData.hlsUrl ? vodData.hlsUrl : `${CDN_URL.S3_BOLT_PLUS}/${vodData.folderPath}/master.m3u8` );//firstVod.hlsUrl;
      }
    }


    const extraChannelData: any = {};
    if (channelData.transmitPrefix?.trim() && channelData?.enableTransmitAd) {
      if (!currentChannel.enableTransmitAd) {
        extraChannelData.backupUrl = currentChannel.url;
      }
      const prefixUrl = new URL(channelData.transmitPrefix?.trim());
      const channelUrl = new URL(channelData.url);
      channelData.url = prefixUrl.origin + prefixUrl.pathname?.replace(/\/$/, '') + channelUrl.pathname;
    } else {
      if (currentChannel.enableTransmitAd && currentChannel.backupUrl) {
        channelData.url = currentChannel.backupUrl;
      }
      channelData.enableTransmitAd = false;
    }
    const channel = await this.channel.findByIdAndUpdate(
      channelId,
      { ...channelData, ...extraChannelData },
      { new: true },
    );

    if (channelData?.tags?.length) {
      this.tagService.syncTags(channelData.tags);
    }
    return channel;
  }

  public async deleteChannel(channelId: string) {
    const channel = await this.channel.findByIdAndDelete(channelId);
    await this.boltId.findOneAndDelete({ url: channel.channelId });
    return channel;
  }

  public async getChannels(
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy?: string,
    orderDirection?: string,
    product?: string,
  ) {
    const filter: any = query
      ? {
          $or: [
            { title: new RegExp(query, 'i') },
            { subtitle: new RegExp(query, 'i') },
            { description: new RegExp(query, 'i') },
            { channelId: new RegExp(query, 'i') },
            { sourceType: new RegExp(query, 'i') },
          ],
        }
      : {};
    let select: string[] = [];
    if (product !== 'admin') {
      filter.status = STATUS.ACTIVE;
      select = ['-streamKey', '-sourceType', '-sourceUrl', '-isOnMobile', '-isOnTV', '-isOnWeb'];
    }
    const channelQuery = this.channel.find(filter).select(select).skip(skip).limit(limit);
    if (orderBy) {
      const sort: any = {};
      sort[orderBy] = orderDirection === 'asc' ? 1 : -1;
      channelQuery.sort(sort);
    } else {
      channelQuery.sort({ createdAt: -1 });
    }
    const total = await this.channel.find().merge(channelQuery).skip(0).limit(null).countDocuments();
    const channels = await channelQuery;
    return {
      data: channels || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getChannelsForEngine() {
    const channels: { id: string; videos: string[] }[] = [];
    const dugoutChannels = await this.channel.find({ sourceType: CHANNEL_SOURCE_TYPE.DUGOUT, status: STATUS.ACTIVE });
    await Promise.all(
      dugoutChannels
        ?.filter((item) => item?.sourceUrl?.includes('?p='))
        ?.map(async (dugoutChannel, index) => {
          const files = await getDugoutVideos(dugoutChannel.sourceUrl);
          channels.push({ id: dugoutChannel.id, videos: files });
        }),
    );
    return channels;
  }

  public async getHomeChannels() {
    const categories = await this.channelCategory.aggregate([
      {
        $match: {
          status: STATUS.ACTIVE,
        },
      },
      {
        $lookup: {
          from: 'channels',
          let: { category: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: { $and: [{ $in: ['$$category', '$categories'] }, { $eq: ['$status', STATUS.ACTIVE] }] },
              },
            },
            {
              $addFields: {
                id: '$_id',
              },
            },
            {
              $unset: ['streamKey', 'sourceType', 'sourceUrl', 'isOnMobile', 'isOnTV', 'isOnWeb'],
            },
          ],
          as: 'channels',
        },
      },
      {
        $sort: { order: 1 },
      },
      {
        $addFields: {
          id: '$_id',
        },
      },
    ]);
    const data: {
      [symbol: string]: {
        categoryId: string;
        title: string;
        order: number;
        icon: string;
        background: string;
        channels: Array<Channel>;
      };
    } = {};
    categories.forEach((category) => {
      if (category.channels.length > 0) {
        data[category.name?.trim()] = {
          categoryId: category.id,
          title: category.name,
          icon: category.icon,
          order: category.order,
          background: category.background,
          channels: category.channels,
        };
      }
    });

    return data;
  }

  public async getHomeChannelsV2(country: string | RegExp, parental: boolean) {
    let countryRegExp: RegExp;
    if (country instanceof RegExp) {
      countryRegExp = country;
    } else {
      countryRegExp = new RegExp(country, 'gi');
    }

    // const cachedData = await this.redisService.getValue(REDIS_KEYS.DISCOVER_CATEGORIES);
    // if (cachedData) {
    //   return cachedData;
    // }
    
    const categories = await this.channelCategory.aggregate([
      {
        $match: {
          status: STATUS.ACTIVE,
        },
      },
      {
        $lookup: {
          from: 'channels',
          let: { category: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: { $and: [{ $in: ['$$category', '$categories'] }, { $eq: ['$status', STATUS.ACTIVE] }, ...(parental !== false ? [{ $ne: ['$parental', parental] }]: [])] },
              },
            },
            {
              $addFields: {
                id: '$_id',
              },
            },
            {
              $unset: ['streamKey', 'sourceType', 'sourceUrl', 'isOnMobile', 'isOnTV', 'isOnWeb'],
            },
          ],
          as: 'channels',
        },
      },
      {
        $sort: { order: 1 },
      },
      {
        $addFields: {
          id: '$_id',
        },
      },
    ]);
    const data: {
      [symbol: string]: {
        categoryId: string;
        title: string;
        order: number;
        icon: string;
        type: 'channel' | 'bloomberg' | 'rewind';
        background: string;
        items?: Array<any>;
        partner: string;
        slug?: string;
      };
    } = {};
    categories.forEach((category) => {
      if (category.channels.length > 0) {
        data[category.name?.trim()] = {
          categoryId: category.id,
          title: category.name,
          icon: category.icon,
          order: category.order > 3 ? category.order + 2 : category.order, // highlight bloomberg right after News
          type: 'channel',
          background: category.background,
          items: category.channels.map((item: any) => ({
            ...item,
            geoBlocked: Env.IS_DEV
              ? false
              : item.restrictedCountries.some((_country: string) => countryRegExp.test(_country)) ||
                !item.availableCountries.some((_country: string) => countryRegExp.test(_country)),
          })),
          partner: 'boltplus',
        };
      }
    });

    const topBloombergCategory = await CategoryModel.findOne({ slug: 'bloomberg' });
    const bloombergCategories = await SubCategoryModel.find({ partner: topBloombergCategory.partner })
      .populate({
        path: 'bloomberg_channels',
      })
      .populate('partner');
    for (const [index, bloombergCategory] of bloombergCategories.entries()) {
      data[bloombergCategory.name] = {
        categoryId: bloombergCategory.id,
        title: bloombergCategory.name,
        icon: bloombergCategory.icon,
        order: index + 24,
        items: ((bloombergCategory as any).bloomberg_channels as any[]).map((item: any) => ({
          ...item._doc,
          id: item._id,
          channelId: item._id,
          geoBlocked: false,
          isLive: true,
          url: item.media.url,
          enableChat: true,
        })),
        type: (bloombergCategory.partner as any)?.slug,
        partner: (bloombergCategory.partner as any)?.slug,
        slug: bloombergCategory.slug,
        background: bloombergCategory.thumbnails.landscape,
      };
    }

    /*
    const rewinds = await streamRecordModel.aggregate([
      {
        $match: {
          deleted: false,
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $limit: 20,
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $project: {
          channelId: '$_id',
          id: '$_id',
          url: 1,
          thumbnail: 1,
          title: 1,
          description: 1,
          categories: 1,
          user: {
            id: 1,
            firstName: 1,
            lastName: 1,
            username: 1,
            photoUrl: 1,
          },
        },
      },
      {
        $addFields: {
          isLive: true,
          enableChat: true,
        },
      },
    ]);
    data.Rewinds = {
      categoryId: 'rewind',
      title: 'REWINDS ON BOLT+',
      icon: null,
      order: 0,
      items: rewinds,
      type: 'rewind',
      background: '',
      partner: 'boltplus',
    };
    */
    this.redisService.setValue(REDIS_KEYS.DISCOVER_CATEGORIES, data, 3600);
    return data;
  }

  public async getFollowedChannels(userId: string) {
    const channels = await this.channelFollow.aggregate([
      { $match: { user: userId } },
      {
        $lookup: {
          from: 'channels',
          as: 'channel',
          localField: 'channel',
          foreignField: '_id',
        },
      },
      { $project: { _id: 0, channel: { $first: '$channel' } } },
      {
        $unset: ['streamKey', 'sourceType', 'sourceUrl', 'isOnMobile', 'isOnTV', 'isOnWeb'],
      },
    ]);
    return channels;
  }

  public async getTrendingChannels() {
    const channels = await this.channel
      .find({ categories: '6268a572411eaadc0dd1b19f', status: STATUS.ACTIVE })
      .select(['-streamKey', '-sourceType', '-sourceUrl', '-isOnMobile', '-isOnTV', '-isOnWeb']);
    return channels;
  }

  public async getTrendingChannelsV2(limit: number = 5) {
    const channels = await this.trendingChannel.aggregate([
      { $match: { status: STATUS.ACTIVE } },
      {
        $lookup: {
          from: 'channels',
          as: 'channel',
          localField: 'channel',
          foreignField: '_id',
        },
      },
      { $unwind: '$channel' },
      { $sort: { order: 1, createdAt: -1 } },
      { $limit: limit },
      {
        $project: {
          id: '$_id',
          channelId: '$channel._id',
          boltId: '$channel.channelId',
          photoUrl: '$channel.logo',
          thumbnail: '$channel.thumbnail',
          url: '$channel.url',
          fullName: '$channel.title',
          description: '$channel.description',
          status: 1,
          order: 1,
        },
      },
    ]);
    return channels;
  }

  public async addTrendingChannel(channelId: string) {
    if (await this.channel.findById(channelId)) {
      const lastChannel = await this.trendingChannel.find().sort({ order: -1 }).limit(1);
      const order = lastChannel && lastChannel[0] ? lastChannel[0].order : 1;
      const data = await this.trendingChannel.findOneAndUpdate(
        { channel: channelId },
        { order, status: STATUS.ACTIVE },
        { upsert: true },
      );
      return data;
    } else {
      throw new NotFoundException('Channel');
    }
  }

  public async addTrendingChannels(channelIds: string[]) {
    const existingCount = await this.channel
      .find({ _id: { $in: channelIds?.map((id) => new mongoose.Types.ObjectId(id)) } })
      .count();
    if (existingCount === channelIds?.length) {
      const lastChannel = await this.trendingChannel.find().sort({ order: -1 }).limit(1);
      const maxOrder = lastChannel && lastChannel[0] ? lastChannel[0].order : 0;
      const data = await this.trendingChannel.create(
        channelIds.map((channel, index) => ({ channel, order: maxOrder + index + 1, status: STATUS.ACTIVE })),
      );
      return data;
    } else {
      throw new NotFoundException('Channels');
    }
  }

  public async updateTrendingChannelOrder(id: string, order: number) {
    const { order: originOrder } = await this.trendingChannel.findById(id);
    if (order === originOrder) {
      return true;
    }
    if (order < originOrder) {
      await this.trendingChannel.updateMany(
        { _id: { $ne: id }, order: { $gte: order, $lt: originOrder } },
        { $inc: { order: 1 } },
      );
    } else {
      await this.trendingChannel.updateMany(
        { _id: { $ne: id }, order: { $lte: order, $gt: originOrder } },
        { $inc: { order: -1 } },
      );
    }

    await this.trendingChannel.findByIdAndUpdate(id, { order });
    return true;
  }

  public async deleteTrendingChannel(id: string) {
    const channel = await this.trendingChannel.findByIdAndDelete(id, { returnOriginal: true });
    if (channel) {
      await this.trendingChannel.updateMany({ order: { $gt: channel?.order } }, { $inc: { order: -1 } });
    } else {
      throw new NotFoundException('Channel');
    }
  }

  public async getChannelsByCategory(categoryId: string, parentalControl: boolean) {
    const channels = await this.channel
      .find({ categories: categoryId, status: STATUS.ACTIVE, ...(parentalControl !== false && { parental: { $ne: parentalControl } }) })
      .sort({ updatedAt: -1 })
      .select(['-streamKey', '-sourceType', '-sourceUrl', '-isOnMobile', '-isOnTV', '-isOnWeb']);
    return channels;
  }

  public async createVideo(videoData: VideoDto) {
    const video = await this.video.create(videoData);
    return video;
  }

  public async createVod(videoData: VodDto) {
    const video = await this.vod.create(videoData);
    await this.processVodVideo(video);
    return video;
  }


  public async processVodVideo(data: any) {
    const queue = new Queue(JOB_NAMES.FFMPEG_PROCESS_VOD_FILES, { redis });
    const dataDoc = data._doc;
    queue.add(
      { ...dataDoc },
      {
        jobId: `${Date.now()}-${dataDoc._id}`,
        repeat: undefined,
        removeOnComplete: 100,
        removeOnFail: 100,
      },
    );
    return true;
  }


  public async getVideo(videoData: VideoDto) {
    const video = await this.video.findOne(videoData);
    return video;
  }

  public async getVideos(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query
      ? {
          $or: [{ name: new RegExp(query, 'i') }],
        }
      : {};
    const nameQuery = this.video.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      nameQuery.sort({ title: 1 });
    } else {
      nameQuery.sort({ createdAt: -1 });
    }
    const total = await this.video.find().merge(nameQuery).skip(0).limit(null).countDocuments();
    const videos = await nameQuery;
    return {
      data: videos || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }


  public async getVod(videoData: VideoDto) {
    const video = await this.vod.findOne(videoData);
    return video;
  }

  public async getVods(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query
      ? {
          $or: [{ name: new RegExp(query, 'i') }],
        }
      : {};
    const nameQuery = this.vod.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      nameQuery.sort({ title: 1 });
    } else {
      nameQuery.sort({ createdAt: -1 });
    }
    const total = await this.vod.find().merge(nameQuery).skip(0).limit(null).countDocuments();
    const vod = await nameQuery;
    return {
      data: vod || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async followChannel(follow: boolean, channelId: string, userId: string) {
    if (follow) {
      await this.channelFollow.findOneAndUpdate({ channel: channelId, user: userId }, {}, { upsert: true });
    } else {
      await this.channelFollow.findOneAndDelete({ channel: channelId, user: userId });
    }
    return true;
  }

  public async getAnalytics(channel: Channel) {
    const followers = await this.channelFollow.aggregate([
      {
        $facet: {
          days: [
            {
              $match: {
                channel: channel._id,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }, '-', { $toString: '$day' }],
                },
                total: { $sum: 1 },
              },
            },
          ],
          months: [
            {
              $match: {
                channel: channel._id,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }],
                },
                total: { $sum: 1 },
              },
            },
          ],
          years: [
            {
              $match: {
                channel: channel._id,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $toString: '$year',
                },
                total: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);
    const impressions = await this.track.aggregate([
      {
        $facet: {
          days: [
            {
              $match: {
                endpoint: `/entity/${channel.channelId}`,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }, '-', { $toString: '$day' }],
                },
                total: { $sum: 1 },
              },
            },
          ],
          months: [
            {
              $match: {
                endpoint: `/entity/${channel.channelId}`,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }],
                },
                total: { $sum: 1 },
              },
            },
          ],
          years: [
            {
              $match: {
                endpoint: `/entity/${channel.channelId}`,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $toString: '$year',
                },
                total: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);
    return { followers, impressions };
  }

  public async getLiveChannels(page: number, limit: number) {
    const data = await this.channel.aggregate(
      [
        { $match: { isLive: true, sourceType: { $in: ['HLS', 'HLSFW', 'RTMP'] } } },
        { $sort: { updatedAt: -1 } },
        {
          $lookup: {
            from: 'channel_follows',
            localField: '_id',
            foreignField: 'channel',
            as: 'followers',
          },
        },
        {
          $addFields: {
            username: '$channelId',
            boltId: '$channelId',
            photoUrl: '$logo',
            fullName: '$title',
            followers: { $size: '$followers' },
          },
        },
        {
          $unset: ['streamKey', 'sourceType', 'sourceUrl', 'isOnMobile', 'isOnTV', 'isOnWeb'],
        },
        { ...FACETS.pagination(page, limit) },
      ],
      { allowDiskUse: true },
    );

    return {
      data: data[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count || 0,
    };
  }

  public async getLiveChannelsV2(page: number, limit: number) {
    const data = await this.channel.aggregate(
      [
        { $match: { isLive: true, sourceType: { $in: ['HLS', 'HLSFW', 'RTMP'] } } },
        { $sort: { liveOrder: -1, updatedAt: -1 } },
        {
          $lookup: {
            from: 'channel_follows',
            localField: '_id',
            foreignField: 'channel',
            as: 'followers',
          },
        },
        {
          $project: {
            _id: '$_id',
            username: '$channelId',
            boltId: '$channelId',
            photoUrl: '$logo',
            thumbnail: '$thumbnail',
            fullName: '$title',
            followers: { $size: '$followers' },
          },
        },
        { ...FACETS.pagination(page, limit) },
      ],
      { allowDiskUse: true },
    );

    return {
      data: data[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count || 0,
    };
  }
}
