import * as moment from 'moment';
import mongoose, { AnyObject } from 'mongoose';
import * as Papa from 'papaparse';

import { BOLT_APPS } from '_app/config';
import { AnalyticsTrackViewsDto, BaseListDto, BaseTimeRangeDto, MetricsDto } from '_app/dtos';
import {
  ANALYTICS_TRACK_TYPE,
  ANTMEDIA_WEBHOOK_ACTION,
  AWS_IVS_STREAM_STATE,
  DateRangeType,
  DirectionType,
  REACTION_TYPE,
  STATUS,
} from '_app/enums';
import { NotFoundException } from '_app/exceptions';
import { LINK_TYPE, User } from '_app/interfaces';
import { BaseService } from '_app/interfaces/baseService.interface';
import {
  antmediaWebhookModel,
  awsIvsWebhookModel,
  boltTransactionModel,
  bpLinkModel,
  channelModel,
  impressionModel,
  nftFeedModel,
  nftProfileModel,
  radioStationModel,
  streamFeedCommentModel,
  streamFeedModel,
  streamFeedReactionModel,
  streamMessageModel,
  streamProfileModel,
  streamRecordModel,
  trackModel,
  userFollowModel,
  userModel,
} from '_app/models';
import {
  FACETS,
  GROUPS,
  LOOK_UPS,
  POPULATE,
  PROJECTIONS,
  StreamFeedByUserQueryWithFilter,
  calculatePulseScore,
  getDateRangeFilterFromQuery,
  getNanoId,
  getPreviousDateRangeFilterFromQuery,
} from '_app/utils';

import { ElasticService } from './elastic.service';
import { FeedService } from './feed.service';
import { LinkService } from './link.service';
import { UserService } from './user.service';

export class AnalyticsService extends BaseService {
  static _sharedInstance: AnalyticsService = null;
  private user = userModel;
  private streamProfile = streamProfileModel;
  private nftProfile = nftProfileModel;
  private streamFeed = streamFeedModel;
  private streamFeedReaction = streamFeedReactionModel;
  private streamFeedComment = streamFeedCommentModel;
  private nftFeed = nftFeedModel;
  private channel = channelModel;
  private radio = radioStationModel;
  private impression = impressionModel;
  private userFollowers = userFollowModel;
  private antmediaWebhook = antmediaWebhookModel;
  private awsIvsWebhook = awsIvsWebhookModel;
  private streamRecords = streamRecordModel;
  private streamMessage = streamMessageModel;
  private track = trackModel;
  private boltTransaction = boltTransactionModel;
  private feedService = FeedService.getInstance();
  private userService = UserService.getInstance();
  private elasticService = ElasticService.Instance;
  private linkService = LinkService.Instance;
  private entityViewsMap: Map<string, number> = new Map();
  private TRACK_INTERVAL = 5 * 60 * 1000; // 5 mins

  static getInstance() {
    if (!AnalyticsService._sharedInstance) {
      AnalyticsService._sharedInstance = new AnalyticsService();
    }
    return AnalyticsService._sharedInstance;
  }

  constructor() {
    super('analytics-service');
  }

  public async getAnalytics(startDate?: number, endDate?: number) {
    const total = await this.user.countDocuments();
    const appleUsers = await this.user
      .find({ providers: { $elemMatch: { providerId: 'apple.com' } } })
      .countDocuments();
    const googleUsers = await this.user
      .find({ providers: { $elemMatch: { providerId: 'google.com' } } })
      .countDocuments();
    const walletUsers = await this.user.find({ providers: { $elemMatch: { providerId: 'wallet' } } }).countDocuments();
    const emailVerifiedUsers = await this.user.find({ emailVerified: true }).countDocuments();
    const streamers = await this.streamProfile.find({ status: STATUS.ACTIVE }).countDocuments();
    const nftCreators = await this.nftProfile.find({ status: STATUS.ACTIVE }).countDocuments();

    const streamFeeds = await this.streamFeed.find().countDocuments();
    const nftFeeds = await this.nftFeed.find().countDocuments();

    const tvChannels = await this.channel.find().countDocuments();
    const radioChannels = await this.radio.find().countDocuments();

    return {
      users: {
        total,
        appleUsers,
        googleUsers,
        walletUsers,
        emailVerifiedUsers,
        streamers,
        nftCreators,
      },
      feeds: {
        streamFeeds,
        nftFeeds,
      },
      channels: {
        tv: tvChannels,
        radio: radioChannels,
      },
    };
  }

  public async getStreamFeeds(limit: number, page: number, query?: any) {
    let filter: AnyObject = getDateRangeFilterFromQuery(query);
    if (query?.text?.trim()) {
      filter = { ...filter, $text: { $search: query?.text } };
    }
    const data = await this.streamFeed.aggregate(
      [
        { $match: filter },
        {
          $lookup: {
            from: 'users',
            as: 'creator',
            localField: 'creator',
            foreignField: '_id',
          },
        },
        { $unwind: '$creator' },
        {
          $lookup: {
            from: 'stream_records',
            as: 'rewind',
            localField: 'rewind',
            foreignField: '_id',
          },
        },
        { $unwind: { path: '$rewind', preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: 'stream_feed_reactions',
            as: 'likes',
            let: { feed_id: '$_id' },
            pipeline: [
              {
                $match: {
                  $and: [
                    {
                      $expr: { $eq: ['$feed', '$$feed_id'] },
                    },
                    { type: REACTION_TYPE.LIKE },
                  ],
                },
              },
            ],
          },
        },
        {
          $lookup: {
            from: 'stream_feed_comments',
            as: 'comments',
            localField: '_id',
            foreignField: 'feed',
          },
        },
        {
          $project: {
            _id: 0,
            id: '$_id',
            text: 1,
            image: 1,
            video: 1,
            rewind: 1,
            likes: { $size: '$likes' },
            comments: { $size: '$comments' },
            'creator.username': 1,
            'creator.id': '$creator._id',
            'creator.photoUrl': '$creator.photoUrl',
            'creator.fullName': { $concat: ['$creator.firstName', ' ', '$creator.lastName'] },
            createdAt: 1,
            updatedAt: 1,
          },
        },
        {
          $sort: query.orderBy ? { [query.orderBy as string]: query?.direction === 'asc' ? -1 : 1 } : { createdAt: -1 },
        },
        {
          $facet: {
            data: [{ $match: {} }, { $skip: (page - 1) * limit }, { $limit: limit }],
            pagination: [{ $count: 'count' }],
          },
        },
      ],
      { allowDiskUse: true },
    );
    return {
      data: data[0]?.data?.map(POPULATE.mapRewindToFeedDetails) || [],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count || 0,
    };
  }

  public async getTopPoster(limit: number, page: number, query?: any) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);
    const data = await this.streamFeed.aggregate(
      [
        { $match: dateFilter },
        {
          $group: {
            _id: '$creator',
            posts: { $sum: 1 },
            postIds: { $push: '$_id' },
          },
        },
        {
          $lookup: {
            from: 'users',
            as: 'user',
            localField: '_id',
            foreignField: '_id',
          },
        },
        { $unwind: '$user' },
        {
          $lookup: {
            from: 'stream_feed_reactions',
            as: 'likes',
            let: { postIds: '$postIds' },
            pipeline: [
              {
                $match: {
                  $and: [
                    {
                      $expr: { $in: ['$feed', '$$postIds'] },
                    },
                    { type: REACTION_TYPE.LIKE },
                  ],
                },
              },
            ],
          },
        },
        {
          $lookup: {
            from: 'stream_feed_comments',
            as: 'comments',
            localField: 'postIds',
            foreignField: 'feed',
          },
        },
        {
          $lookup: {
            from: 'user_follows',
            as: 'followers',
            localField: 'user._id',
            foreignField: 'leader',
          },
        },
        {
          $lookup: {
            from: 'user_follows',
            as: 'followings',
            localField: 'user._id',
            foreignField: 'user',
          },
        },
        {
          $project: {
            _id: 0,
            posts: 1,
            likes: { $size: '$likes' },
            comments: { $size: '$comments' },
            followers: { $size: '$followers' },
            followings: { $size: '$followings' },
            'user.username': 1,
            'user.id': '$user._id',
            'user.photoUrl': '$user.photoUrl',
            'user.fullName': { $concat: ['$user.firstName', ' ', '$user.lastName'] },
            'user.createdAt': '$user.createdAt',
          },
        },
        {
          $sort: query.orderBy ? { [query.orderBy as string]: query?.direction === 'asc' ? -1 : 1 } : { posts: -1 },
        },
        {
          $facet: {
            data: [{ $match: {} }, { $skip: (page - 1) * limit }, { $limit: limit }],
            pagination: [{ $count: 'count' }],
          },
        },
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

  public async getBoltedFeeds(limit: number, page: number, query?: any) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);
    const data = await this.streamFeed.aggregate(
      [
        { $match: { ...dateFilter, $text: { $search: '#getbolted' } } },
        {
          $group: {
            _id: '$creator',
            posts: { $sum: 1 },
            postIds: { $push: '$_id' },
          },
        },
        {
          $lookup: {
            from: 'users',
            as: 'user',
            localField: '_id',
            foreignField: '_id',
          },
        },
        { $unwind: '$user' },
        {
          $lookup: {
            from: 'stream_feed_reactions',
            as: 'likes',
            let: { postIds: '$postIds' },
            pipeline: [
              {
                $match: {
                  $and: [
                    {
                      $expr: { $in: ['$feed', '$$postIds'] },
                    },
                    { type: REACTION_TYPE.LIKE },
                  ],
                },
              },
            ],
          },
        },
        {
          $lookup: {
            from: 'stream_feed_comments',
            as: 'comments',
            localField: 'postIds',
            foreignField: 'feed',
          },
        },
        {
          $lookup: {
            from: 'user_follows',
            as: 'followers',
            localField: 'user._id',
            foreignField: 'leader',
          },
        },
        {
          $lookup: {
            from: 'user_follows',
            as: 'followings',
            localField: 'user._id',
            foreignField: 'user',
          },
        },
        {
          $project: {
            _id: 0,
            posts: 1,
            likes: { $size: '$likes' },
            comments: { $size: '$comments' },
            followers: { $size: '$followers' },
            followings: { $size: '$followings' },
            'user.username': 1,
            'user.id': '$user._id',
            'user.photoUrl': '$user.photoUrl',
            'user.fullName': { $concat: ['$user.firstName', ' ', '$user.lastName'] },
            'user.createdAt': '$user.createdAt',
          },
        },
        {
          $sort: query.orderBy ? { [query.orderBy as string]: query?.direction === 'asc' ? -1 : 1 } : { likes: -1 },
        },
        {
          $facet: {
            data: [{ $match: {} }, { $skip: (page - 1) * limit }, { $limit: limit }],
            pagination: [{ $count: 'count' }],
          },
        },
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

  public async getStreamFeedChart(query?: MetricsDto) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);
    const data = await this.streamFeed.aggregate(
      [
        { $match: dateFilter },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt',
                timezone: query?.timezone || 'Europe/London',
              },
            },
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            date: '$_id',
            count: 1,
            _id: 0,
          },
        },
        {
          $sort: { date: 1 },
        },
      ],
      { allowDiskUse: true },
    );
    return data;
  }

  public async exportFeedCSV(query: any) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);
    let filter = {};
    if (query?.text?.trim()) {
      filter = { ...filter, $text: { $search: query?.text } };
    }
    const data = await this.streamFeed.aggregate(
      [
        { $match: filter },
        {
          $lookup: {
            from: 'users',
            as: 'creator',
            let: { user: '$creator' },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ['$_id', '$$user'] },
                },
              },
              {
                $lookup: {
                  from: 'stream_feeds',
                  as: 'totalPosts',
                  let: {},
                  pipeline: [
                    {
                      $match: {
                        $and: [{ $expr: { $eq: ['$creator', '$$user'] } }, dateFilter],
                      },
                    },
                  ],
                },
              },
              {
                $lookup: {
                  from: 'stream_feed_reactions',
                  as: 'totalLikes',
                  let: {},
                  pipeline: [
                    {
                      $match: {
                        $and: [{ $expr: { $eq: ['$user', '$$user'] } }, dateFilter],
                      },
                    },
                  ],
                },
              },
              {
                $lookup: {
                  from: 'user_follows',
                  as: 'followers',
                  localField: '_id',
                  foreignField: 'leader',
                },
              },
              {
                $lookup: {
                  from: 'user_follows',
                  as: 'followings',
                  localField: '_id',
                  foreignField: 'user',
                },
              },
            ],
          },
        },
        { $unwind: '$creator' },
        {
          $lookup: {
            from: 'stream_feed_reactions',
            as: 'likes',
            let: { feed_id: '$_id' },
            pipeline: [
              {
                $match: {
                  $and: [
                    {
                      $expr: { $eq: ['$feed', '$$feed_id'] },
                    },
                    { type: REACTION_TYPE.LIKE },
                  ],
                },
              },
            ],
          },
        },
        {
          $lookup: {
            from: 'stream_feed_comments',
            as: 'comments',
            localField: '_id',
            foreignField: 'feed',
          },
        },
        {
          $project: {
            _id: 0,
            id: '$_id',
            text: 1,
            image: 1,
            video: 1,
            likes: { $size: '$likes' },
            comments: { $size: '$comments' },
            'creator.username': 1,
            'creator.id': '$creator._id',
            'creator.photoUrl': '$creator.photoUrl',
            'creator.totalPosts': { $size: '$creator.totalPosts' },
            'creator.totalLikes': { $size: '$creator.totalLikes' },
            'creator.fullName': { $concat: ['$creator.firstName', ' ', '$creator.lastName'] },
            'creator.followers': { $size: '$creator.followers' },
            'creator.followings': { $size: '$creator.followings' },
            createdAt: 1,
            updatedAt: 1,
          },
        },
        {
          $sort: query.orderBy ? { [query.orderBy as string]: query?.direction === 'asc' ? -1 : 1 } : { createdAt: -1 },
        },
      ],
      { allowDiskUse: true },
    );

    const csv = Papa.unparse(
      data.map(({ creator, id, likes, text, image, video, comments, createdAt }: any, index: number) => ({
        No: index + 1,
        postId: id,
        username: creator?.username,
        fullName: creator?.fullName,
        userId: creator?.id,
        text,
        image,
        video,
        likes,
        comments,
        totalPosts: creator.totalPosts,
        totalLikes: creator.totalLikes,
        PostedDate: moment(createdAt).format('MMM DD, yyyy, hh:mma'),
      })),
    );
    return csv;
  }

  public async exportGetBoltedCSV(query: any) {
    const { data } = await this.getBoltedFeeds(999999999, 1, query);
    const csv = Papa.unparse(
      data.map(({ user, posts, followers, comments, followings, likes }: any, index: number) => ({
        No: index + 1,
        username: user?.username,
        fullName: user?.fullName,
        userId: user?.id,
        posts,
        likes,
        comments,
        followers,
        followings,
        registerDate: moment(Number(user?.createdAt)).format('MMM DD, yyyy'),
      })),
    );
    return csv;
  }

  public async getStreamFeedImpressionsByUser(userId: string, dateFilter: AnyObject) {
    const result = await this.impression.aggregate([
      { ...LOOK_UPS.IMPRESSION_STREAM_FEED },
      { $match: { 'stream_feed.creator': userId, ...dateFilter } },
      { $count: 'count' },
    ]);
    return (result && result[0] && result[0].count) || 0;
  }

  public async getTopImpressionUserList(page: number, limit: number, userId: string, dateFilter: AnyObject) {
    const data = await this.impression.aggregate([
      { ...LOOK_UPS.IMPRESSION_STREAM_FEED },
      { $match: { 'stream_feed.creator': userId, ...dateFilter } },
      { $group: { _id: '$user', user: { $addToSet: '$user' }, count: { $sum: 1 } } },
      { $unwind: '$user' },
      { ...LOOK_UPS.COMMON_USER },
      { $unwind: '$user' },
      { $replaceRoot: { newRoot: { $mergeObjects: ['$user', '$$ROOT'] } } },
      { $match: { $expr: { $ne: ['$_id', new mongoose.Types.ObjectId(userId)] } } },
      { ...LOOK_UPS.USER_FOLLOWERS },
      {
        $unwind: {
          path: '$followers',
          preserveNullAndEmptyArrays: true,
        },
      },
      { ...LOOK_UPS.USER_FOLLOWING },
      {
        $unwind: {
          path: '$following',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        ...LOOK_UPS.USER_FOLLOWED(userId),
      },
      { $sort: { count: -1, createdAt: -1 } },
      { $project: { ...PROJECTIONS.USER_PROJECTION.$project, impressions: '$count' } },
      { ...FACETS.pagination(page, limit) },
    ]);
    return {
      data: data[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count || 0,
    };
  }

  public async getTopImpressionUser(userId: string, dateFilter: AnyObject) {
    const {
      data: [data],
    } = await this.getTopImpressionUserList(1, 1, userId, dateFilter);
    return data;
  }

  public async getUserAnalyticsOverview(userId: string, query: MetricsDto) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);
    const prevDateFilter: AnyObject = getPreviousDateRangeFilterFromQuery(query);
    let prevImpressions = 0;
    let prevFollowers = 0;

    const impressions = await this.getStreamFeedImpressionsByUser(userId, dateFilter);
    const followers = await this.userFollowers.find().countDocuments({ ...dateFilter, leader: userId });

    const hasDateRangeFilter = query?.startDate && query?.endDate;
    if (hasDateRangeFilter) {
      prevImpressions = await this.getStreamFeedImpressionsByUser(userId, prevDateFilter);
      prevFollowers = await this.userFollowers.find().countDocuments({ ...prevDateFilter, leader: userId });
    }

    return {
      impressions,
      impressions_rate:
        hasDateRangeFilter && prevImpressions ? ((impressions - prevImpressions) / prevImpressions) * 100 : 0,
      clicks: impressions,
      followers,
      follows_increase: hasDateRangeFilter ? followers - prevFollowers : 0,
    };
  }

  public async getUserAnalyticsFollowers(userId: string, query: MetricsDto) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);

    const totalFollowers = await this.userFollowers.find().countDocuments({ leader: userId });
    const newFollowers = await this.userFollowers.find().countDocuments({ ...dateFilter, leader: userId });

    return {
      totalFollowers,
      newFollowers,
    };
  }

  public async getUserAnalyticsFollowersChart(userId: string, query: MetricsDto) {
    const dateUnit = (query?.dateUnit || DateRangeType.month) as DateRangeType;
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);

    const data = await this.userFollowers.aggregate(
      [
        { $match: { ...dateFilter, leader: userId } },
        GROUPS.GROUP_BY_DATE_COUNT(dateUnit, query.timezone),
        GROUPS.INCREASED_COUNT_SET,
        PROJECTIONS.CHART,
        { $sort: { date: 1 } },
      ],
      { allowDiskUse: true },
    );

    return data;
  }

  public async getUserAnalyticsStreamFeeds(page: number, limit: number, userId: string, query: BaseListDto) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);
    const impressionOrder = query?.direction === DirectionType.ASC ? 1 : -1;
    const feeds = await this.streamFeed.aggregate(
      StreamFeedByUserQueryWithFilter(page, limit, userId, userId, dateFilter, { impressions: impressionOrder }),
      { allowDiskUse: true },
    );

    return {
      data: feeds[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: feeds[0]?.pagination[0]?.count || 0,
    };
  }

  public async getUserAnalyticsStreamFeedsMetric(userId: string, query: BaseTimeRangeDto) {
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);
    const totalPosts = await this.streamFeed.find().countDocuments({ creator: userId, ...dateFilter });

    const totalReactions = await this.streamFeedReaction.aggregate([
      { $match: { ...dateFilter } },
      {
        $lookup: {
          as: 'feeds',
          from: 'stream_feeds',
          let: { feed_id: '$feed' },
          pipeline: [{ $match: { $expr: { $and: [{ $eq: ['$_id', '$$feed_id'] }, { $eq: ['$creator', userId] }] } } }],
        },
      },
      { $unwind: '$feeds' },
      { $count: 'count' },
    ]);

    const totalReplies = await this.streamFeedComment.aggregate([
      { $match: { ...dateFilter } },
      {
        $lookup: {
          as: 'feeds',
          from: 'stream_feeds',
          let: { feed_id: '$feed' },
          pipeline: [{ $match: { $expr: { $and: [{ $eq: ['$_id', '$$feed_id'] }, { $eq: ['$creator', userId] }] } } }],
        },
      },
      { $unwind: '$feeds' },
      { $count: 'count' },
    ]);

    const totalRebolts = await this.streamFeed.aggregate([
      { $match: { ...dateFilter } },
      {
        $lookup: {
          as: 'feeds',
          from: 'stream_feeds',
          foreignField: 'reboltFeed',
          localField: '_id',
          pipeline: [{ $match: { $expr: { $eq: ['$creator', userId] } } }],
        },
      },
      { $unwind: '$feeds' },
      { $count: 'count' },
    ]);

    const impressions = await this.impression.aggregate([
      { $match: { ...dateFilter } },
      {
        $lookup: {
          from: 'stream_feeds',
          as: 'stream_feed',
          let: { feed_id: '$item' },
          pipeline: [
            { $match: { $and: [{ $expr: { $eq: ['$_id', '$$feed_id'] } }, { $expr: { $eq: ['$creator', userId] } }] } },
          ],
        },
      },
      { $match: { 'stream_feed.creator': userId } },
      { $count: 'count' },
    ]);

    const totalBolts = await this.streamFeed.aggregate([
      { $match: { creator: userId, ...dateFilter } },
      { ...LOOK_UPS.FEED_BOLT_COUNT },
      {
        $unwind: '$boltCount',
      },
      { $count: 'count' },
    ]);

    return {
      totalPosts,
      totalReactions: totalReactions[0]?.count || 0,
      totalReplies: totalReplies[0]?.count || 0,
      totalRebolts: totalRebolts[0]?.count || 0,
      impressions: impressions[0]?.count || 0,
      totalBolts: totalBolts[0]?.count || 0,
    };
  }

  public async getUserAnalyticsStreamFeedReactionsChart(userId: string, query: MetricsDto) {
    const dateUnit = (query?.dateUnit || DateRangeType.month) as DateRangeType;
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);

    const data = await this.streamFeedReaction.aggregate(
      [
        { $match: { ...dateFilter } },
        {
          $lookup: {
            as: 'feeds',
            from: 'stream_feeds',
            let: { feed_id: '$feed' },
            pipeline: [
              { $match: { $expr: { $and: [{ $eq: ['$_id', '$$feed_id'] }, { $eq: ['$creator', userId] }] } } },
            ],
          },
        },
        { $unwind: '$feeds' },
        GROUPS.GROUP_BY_DATE_COUNT(dateUnit, query.timezone),
        // GROUPS.INCREASED_COUNT_SET,
        PROJECTIONS.CHART,
        { $sort: { date: 1 } },
      ],
      { allowDiskUse: true },
    );

    return data;
  }

  public async getUserAnalyticsStreamFeedImpressionsChart(userId: string, query: MetricsDto) {
    const dateUnit = (query?.dateUnit || DateRangeType.month) as DateRangeType;
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);

    const data = await this.impression.aggregate(
      [
        { $match: { ...dateFilter } },
        {
          $lookup: {
            from: 'stream_feeds',
            as: 'stream_feed',
            let: { feed_id: '$item' },
            pipeline: [
              {
                $match: { $and: [{ $expr: { $eq: ['$_id', '$$feed_id'] } }, { $expr: { $eq: ['$creator', userId] } }] },
              },
            ],
          },
        },
        { $match: { 'stream_feed.creator': userId } },
        GROUPS.GROUP_BY_DATE_COUNT(dateUnit, query.timezone),
        // GROUPS.INCREASED_COUNT_SET,
        PROJECTIONS.CHART,
        { $sort: { date: 1 } },
      ],
      { allowDiskUse: true },
    );

    return data;
  }

  public async getUserAnalyticsStreamFeedCommentsChart(userId: string, query: MetricsDto) {
    const dateUnit = (query?.dateUnit || DateRangeType.month) as DateRangeType;
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);

    const data = await this.streamFeedComment.aggregate(
      [
        { $match: { ...dateFilter } },
        {
          $lookup: {
            as: 'feeds',
            from: 'stream_feeds',
            let: { feed_id: '$feed' },
            pipeline: [
              { $match: { $expr: { $and: [{ $eq: ['$_id', '$$feed_id'] }, { $eq: ['$creator', userId] }] } } },
            ],
          },
        },
        { $unwind: '$feeds' },
        GROUPS.GROUP_BY_DATE_COUNT(dateUnit, query.timezone),
        // GROUPS.INCREASED_COUNT_SET,
        PROJECTIONS.CHART,
        { $sort: { date: 1 } },
      ],
      { allowDiskUse: true },
    );

    return data;
  }

  public async getUserAnalyticsStreamFeedReboltsChart(userId: string, query: MetricsDto) {
    const dateUnit = (query?.dateUnit || DateRangeType.month) as DateRangeType;
    const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);

    const data = await this.streamFeed.aggregate(
      [
        { $match: { ...dateFilter } },
        {
          $lookup: {
            as: 'feeds',
            from: 'stream_feeds',
            foreignField: 'reboltFeed',
            localField: '_id',
            pipeline: [{ $match: { $expr: { $eq: ['$creator', userId] } } }],
          },
        },
        { $unwind: '$feeds' },
        GROUPS.GROUP_BY_DATE_COUNT(dateUnit, query.timezone),
        // GROUPS.INCREASED_COUNT_SET,
        PROJECTIONS.CHART,
        { $sort: { date: 1 } },
      ],
      { allowDiskUse: true },
    );

    return data;
  }

  public async getUserAnalyticsLiveStream(userId: string, query: MetricsDto) {
    const streamerProfile = await this.streamProfile.findOne({ user: userId }).populate('user');
    const totalAntMediaStreams = await this.antmediaWebhook
      .find()
      .countDocuments({ id: streamerProfile.streamKey, action: ANTMEDIA_WEBHOOK_ACTION.LIVE_STREAM_STARTED });
    const totalIVSStreams = await this.awsIvsWebhook
      .find()
      .countDocuments({ resources: streamerProfile.ivsArn, 'detail.event_name': AWS_IVS_STREAM_STATE.SESSION_CREATED });

    const totalMinutes = await this.awsIvsWebhook.aggregate([
      {
        $match: {
          $or: [
            {
              'detail.event_name': AWS_IVS_STREAM_STATE.SESSION_CREATED,
            },
            {
              'detail.event_name': AWS_IVS_STREAM_STATE.SESSION_ENDED,
            },
          ],
        },
      },
      {
        $group: {
          _id: '$detail.stream_id',
          items: {
            $addToSet: {
              $toLong: '$time',
            },
          },
        },
      },
      {
        $project: {
          _id: '0',
          session: {
            $abs: { $subtract: [{ $arrayElemAt: ['$items', 0] }, { $arrayElemAt: ['$items', -1] }] },
          },
        },
      },
      {
        $group: {
          _id: '_id',
          total: {
            $sum: '$session',
          },
        },
      },
      {
        $project: {
          _id: 0,
          total: { $round: [{ $divide: ['$total', 60 * 1000] }, 0] },
        },
      },
    ]);

    const totalViews = await this.streamRecords.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId.toString()) } },
      { $group: { _id: null, count: { $sum: '$views' } } },
    ]);

    const totalChats = await this.streamMessage.find().countDocuments({ stream: streamerProfile.id });
    const totalImpressions = await this.track
      .find()
      .countDocuments({ endpoint: `/entity/${((streamerProfile.user as any) as User)?.username}` });
    const totalRecords = await this.streamRecords.find().countDocuments({ user: userId });
    const totalBolts = await this.userService.getUserTotalBoltReceived(userId);
    return {
      totalStreams: totalAntMediaStreams + totalIVSStreams,
      totalViews: totalViews[0] ? totalViews[0].count : 0,
      totalMinutes: totalMinutes[0].total,
      totalChats,
      totalImpressions,
      totalRecords,
      totalBolts,
    };
  }

  public async watchStreamRecord(userId: string, streamRecordId: string) {
    const record = await this.streamRecords.findById(streamRecordId);
    if (!record || record?.user?.toString() === userId) {
      // ignore self watch
      return;
    }
    record.views += 1;
    await record.save();
    return true;
  }

  public async getFlashback2023(username: string) {
    const entity: any = await this.userService.checkBoltId(username);
    if (entity?.type !== 'user' || !entity?.originId._id) {
      throw new NotFoundException('User');
    }
    const userId = entity?.originId._id;

    const isStreamer = (await this.streamRecords.countDocuments({ user: userId })) > 0;

    if (!isStreamer) {
      let userData = await this.getGeneralUserFlashback2023(userId?.toString());
      const shareLink = await this.linkService.getFlashbackLink2023(userId, {
        isStreamer: false,
        username: userData.username,
        redirect: `${BOLT_APPS.BOLT_TV_WEBAPP}/flashback/${username}`,
      });
      userData = { ...userData, shareLink: `${BOLT_APPS.BPLINK_BASE}/${shareLink.linkId}` };
      return userData;
    }

    const year = '2023';
    const startDate = moment(year, 'YYYY').startOf('year').toDate();
    const endDate = moment(year, 'YYYY').endOf('year').toDate();

    // streamer flashback
    const streamerData = await this.streamRecords.aggregate([
      {
        $match: {
          $expr: {
            $and: [
              { $eq: ['$user', new mongoose.Types.ObjectId(userId)] },
              { $gt: ['$createdAt', startDate] },
              { $lt: ['createdAt', endDate] },
            ],
          },
        },
      },
      {
        $group: {
          _id: '$user',
          streams: {
            $sum: 1,
          },
          duration: {
            $sum: '$duration',
          },
          views: {
            $sum: '$views',
          },
          firstStreamAt: {
            $first: '$createdAt',
          },
          lastStreamAt: {
            $last: '$createdAt',
          },
          maxDuration: {
            $max: '$duration',
          },
          maxViews: {
            $max: '$views',
          },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $unwind: {
          path: '$user',
          includeArrayIndex: 'string',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: 'stream_messages',
          localField: '_id',
          foreignField: 'stream',
          as: 'chats',
        },
      },
      {
        $addFields: {
          liveChats: {
            $size: '$chats',
          },
        },
      },
      {
        $lookup: {
          from: 'stream_messages',
          as: 'top_members',
          let: {
            user_id: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$stream', '$$user_id'],
                },
              },
            },
            {
              $group: {
                _id: '$sender',
                count: {
                  $sum: 1,
                },
              },
            },
            {
              $sort: {
                count: -1,
              },
            },
          ],
        },
      },
      {
        $addFields: {
          uniqueMembers: {
            $size: '$top_members',
          },
        },
      },
      {
        $lookup: {
          from: 'user_follows',
          as: 'followers',
          let: {
            user_id: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$leader', '$$user_id'],
                },
              },
            },
            {
              $group: {
                _id: '$leader',
                count: {
                  $sum: 1,
                },
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: '$followers',
          includeArrayIndex: 'string',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: 'user_follows',
          as: 'following',
          let: {
            user_id: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$user', '$$user_id'],
                },
              },
            },
            {
              $group: {
                _id: '$user',
                count: {
                  $sum: 1,
                },
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: '$following',
          includeArrayIndex: 'string',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: 'bolt_transactions',
          as: 'boltCount',
          let: {
            user_id: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$receiver', '$$user_id'],
                },
              },
            },
            {
              $group: {
                _id: '$receiver',
                count: {
                  $sum: '$bolt',
                },
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: '$boltCount',
          includeArrayIndex: 'string',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $sort: {
          streams: -1,
        },
      },
      {
        $project: {
          id: '$_id',
          _id: 0,
          username: '$user.username',
          photoUrl: '$user.photoUrl',
          fullName: {
            $concat: ['$user.firstName', ' ', '$user.lastName'],
          },
          liveChats: 1,
          followers: '$followers.count',
          followings: '$following.count',
          duration: 1,
          views: 1,
          streams: 1,
          firstStreamAt: 1,
          lastStreamAt: 1,
          maxDuration: 1,
          maxViews: 1,
          uniqueMembers: 1,
          topMembers: {
            $firstN: {
              n: 6,
              input: '$top_members._id',
            },
          },
          bolt: '$boltCount.count',
        },
      },
    ]);

    let response = streamerData?.[0];
    const topMemberIds = response?.topMembers?.filter((item: any) => item?.toString() !== userId?.toString()) || [];
    if (topMemberIds?.length) {
      const topMembers = await this.user.find({ _id: { $in: topMemberIds } }, { photoUrl: 1, username: 1 });
      response = { ...response, topMembers: topMembers?.slice(0, 5) };
    } else {
      response = { ...response, topMembers: [] };
    }
    const pulseScore = calculatePulseScore(response.views, response.liveChats);
    const shareLink = await this.linkService.getFlashbackLink2023(userId, {
      isStreamer: true,
      username: response.username,
      pulseScore,
      redirect: `${BOLT_APPS.BOLT_TV_WEBAPP}/flashback/${response.username}`,
    });
    response = {
      ...response,
      pulseScore,
      shareLink: `${BOLT_APPS.BPLINK_BASE}/${shareLink.linkId}`,
    };

    return response;
  }

  public async getGeneralUserFlashback2023(userId: string) {
    const userData = await this.user.aggregate([
      {
        $match: {
          $expr: { $eq: ['$_id', new mongoose.Types.ObjectId(userId)] },
        },
      },
      {
        $lookup: {
          from: 'stream_messages',
          localField: '_id',
          foreignField: 'stream',
          as: 'chats',
        },
      },
      {
        $addFields: {
          liveChats: {
            $size: '$chats',
          },
        },
      },
      {
        $lookup: {
          from: 'user_follows',
          as: 'followers',
          let: {
            user_id: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$leader', '$$user_id'],
                },
              },
            },
            {
              $group: {
                _id: '$leader',
                count: {
                  $sum: 1,
                },
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: '$followers',
          includeArrayIndex: 'string',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: 'user_follows',
          as: 'following',
          let: {
            user_id: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$user', '$$user_id'],
                },
              },
            },
            {
              $group: {
                _id: '$user',
                count: {
                  $sum: 1,
                },
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: '$following',
          includeArrayIndex: 'string',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: 'bolt_transactions',
          as: 'boltCount',
          let: {
            user_id: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$receiver', '$$user_id'],
                },
              },
            },
            {
              $group: {
                _id: '$receiver',
                count: {
                  $sum: '$bolt',
                },
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: '$boltCount',
          includeArrayIndex: 'string',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          id: '$_id',
          _id: 0,
          username: 1,
          photoUrl: 1,
          fullName: {
            $concat: ['$firstName', ' ', '$lastName'],
          },
          liveChats: 1,
          followers: '$followers.count',
          followings: '$following.count',
          bolt: '$boltCount.count',
        },
      },
    ]);
    return userData?.[0];
  }

  public async getTopChannels(filter: any) {
    const { orderBy = 'liveChats', direction = 'desc' } = filter;
    const data = await this.channel.aggregate([
      {
        $lookup: {
          from: 'channel_follows',
          as: 'followers',
          let: {
            channel_id: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$channel', '$$channel_id'],
                },
              },
            },
            {
              $group: {
                _id: '$channel',
                count: {
                  $sum: 1,
                },
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: '$followers',
          includeArrayIndex: 'string',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: 'channel_messages',
          as: 'chats',
          let: {
            channel_id: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    {
                      $eq: ['$channel', '$$channel_id'],
                    },
                    {
                      $gte: ['$createdAt', '2023-01-01T00:00:00.000+00:00'],
                    },
                  ],
                },
              },
            },
          ],
        },
      },
      {
        $addFields: {
          liveChats: {
            $size: '$chats',
          },
        },
      },
      {
        $project: {
          _id: 0,
          title: 1,
          channelId: 1,
          status: 1,
          followers: '$followers.count',
          liveChats: 1,
        },
      },
      {
        $sort: {
          [orderBy]: direction === 'desc' ? -1 : 1,
        },
      },
    ]);

    const visitors = await this.getChannelVisitors();
    return data?.map((item) => ({
      ...item,
      views:
        visitors.find((v) => v._id?.replace('/entity/', '')?.toLowerCase() === item?.channelId?.toLowerCase())?.count ||
        0,
    }));
  }

  public async getChannelVisitors() {
    const data = await this.track.aggregate([
      {
        $search: {
          index: 'track_endpoint_index',
          text: {
            query: '/entity/',
            path: 'endpoint',
          },
        },
      },
      {
        $group: {
          _id: '$endpoint',
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    return data;
  }

  public async trackViews(data: AnalyticsTrackViewsDto & { device: string }) {
    const { type, userId = '', entityId, device = '' } = data;
    if (!device || !entityId || !type) {
      return false;
    }
    const mapKey = `${entityId}_${device}_${userId}`;
    const trackTime = this.entityViewsMap.get(mapKey);

    if (!trackTime) {
      this.entityViewsMap.set(mapKey, Date.now());
    } else {
      if (Date.now() - trackTime < this.TRACK_INTERVAL) {
        return false;
      } else {
        this.entityViewsMap.delete(mapKey);
      }
    }

    try {
      switch (type) {
        case ANALYTICS_TRACK_TYPE.CHANNEL:
          await channelModel.findByIdAndUpdate(entityId, { $inc: { views: 1 } });
          break;
        case ANALYTICS_TRACK_TYPE.STREAMER:
          await userModel.updateOne({ _id: entityId }, { $inc: { views: 1 } }, { new: true });
          await this.elasticService.updateIndex({
            index: 'users',
            id: entityId,
            script: {
              source: 'ctx._source.views = (ctx._source.views != null ? ctx._source.views : 0) + params.count',
              lang: 'painless',
              params: {
                count: 1,
              },
            },
          });
          break;
        case ANALYTICS_TRACK_TYPE.FEED:
          await streamFeedModel.findByIdAndUpdate(entityId, { $inc: { views: 1 } });
          break;
        case ANALYTICS_TRACK_TYPE.REWIND:
          await this.streamRecords.findByIdAndUpdate(entityId, { $inc: { views: 1 } });
          break;
        default:
          return false;
      }
      return true;
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }
}
