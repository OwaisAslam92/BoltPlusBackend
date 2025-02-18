import * as Queue from 'bull';
import * as moment from 'moment';

import { AWS_CONFIG, IO_REDIS_CONFIG, JOB_NAMES } from '_app/config';
import { SuspendAccountDto } from '_app/dtos';
import { ANTMEDIA_WEBHOOK_ACTION, EVENT_TYPE, FEED_MEDIA_TYPE, STREAM_RECORD_TYPE, TRENDING_TYPE } from '_app/enums';
import { MediaItem, User } from '_app/interfaces';
import {
  Trending,
  antmediaWebhookModel,
  channelMessageModel,
  channelModel,
  nftFeedCommentModel,
  nftFeedCommentReactionModel,
  nftFeedModel,
  nftFeedReactionModel,
  streamFeedCommentModel,
  streamFeedCommentReactionModel,
  streamFeedModel,
  streamFeedReactionModel,
  streamMessageModel,
  streamProfileModel,
  streamRecordModel,
  trackModel,
  userModel,
  vodModel
} from '_app/models';
import { getSocketClients } from '_app/socket';
import { BoltLogger, getVideoDuration, timer } from '_app/utils';

import {
  AnalyticsService,
  AntmediaService,
  BloombergService,
  CategoryService,
  FFMPEGService,
  IGDBService,
  SlackService,
  TagService,
} from '.';
import { EMAIL_TEMPLATES } from '../config/email';
import { AwsService } from './aws.service';
import { UserService } from './user.service';

export class JobService {
  static _sharedInstance: JobService = null;
  private userService = UserService.getInstance();
  private awsService = AwsService.getInstance();
  private categoryService = CategoryService.getInstance();
  private tagService = TagService.getInstance();
  private analyticsService = AnalyticsService.getInstance();
  private antmediaService = AntmediaService.getInstance();
  private bloombergService = BloombergService.Instance;
  private streamFeedComment = streamFeedCommentModel;
  private streamFeedReaction = streamFeedReactionModel;
  private streamFeedCommentReaction = streamFeedCommentReactionModel;
  private nftFeedComment = nftFeedCommentModel;
  private nftFeedReaction = nftFeedReactionModel;
  private nftFeedCommentReaction = nftFeedCommentReactionModel;
  private channel = channelModel;
  private streamProfile = streamProfileModel;
  private antmediaWebhook = antmediaWebhookModel;
  private track = trackModel;
  private streamRecord = streamRecordModel;
  private streamFeeds = streamFeedModel;
  private vods = vodModel;
  private logger = BoltLogger.getNamedLogger('job-service');

  static getInstance() {
    if (!JobService._sharedInstance) {
      JobService._sharedInstance = new JobService();
    }
    return JobService._sharedInstance;
  }

  public async testJob(job: Queue.Job<any>) {
    const { id } = job.data;
    await job.progress(0);
    await job.update(id);
    await job.progress(100);
  }

  async excuteOneTimeJob(jobName: JOB_NAMES, data?: any) {
    const queue = new Queue(jobName, { redis: IO_REDIS_CONFIG });
    queue.add(data, {
      repeat: undefined,
      // keep the history for the latest 50 records
      removeOnComplete: 50,
      removeOnFail: 50,
    });
  }

  public async sendLiveStreamingEmails(job: Queue.Job<{ streamerId: string; total: number }>) {
    await job.progress(0);
    try {
      const { streamerId } = job.data;
      const streamer = await this.userService.getUserById(streamerId);

      let users: User[] = [];
      let total = 1;
      let page = 1;
      while (users?.length !== total) {
        const data = await this.userService.getStreamEventSubscribers(streamerId, page);
        await this.awsService.sendLiveStreamingEventEmail(data.data, streamer);
        total = data.total;
        users = [...users, ...data.data];
        page = page + 1;
      }

      await job.update({
        streamerId,
        total,
      });
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
    } finally {
      await job.progress(100);
    }
  }

  public async removeStreamFeedReference(job: Queue.Job<{ feedId?: string; commentId?: string }>) {
    await job.progress(0);
    try {
      const { feedId, commentId } = job.data;

      if (feedId) {
        // delete all comments and reactions
        const comments = await this.streamFeedComment.find({ feed: feedId });
        const commentIds = comments.map(({ _id }) => _id);
        await this.streamFeedComment.deleteMany({ feed: feedId });
        if (commentIds?.length) {
          await this.streamFeedCommentReaction.deleteMany({ comment: { $in: comments.map(({ _id }) => _id) } });
        }

        // delete all reactions
        await this.streamFeedReaction.deleteMany({ feed: feedId });
      }

      if (commentId) {
        await this.streamFeedComment.deleteMany({ parentComment: commentId });
        await this.streamFeedCommentReaction.deleteMany({ comment: commentId });
      }

      await job.update({ feedId, commentId });
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
    } finally {
      await job.progress(100);
    }
  }

  public async removeNftFeedReference(job: Queue.Job<{ feedId?: string; commentId?: string }>) {
    await job.progress(0);
    try {
      const { feedId, commentId } = job.data;

      if (feedId) {
        // delete all comments and reactions
        const comments = await this.nftFeedComment.find({ feed: feedId });
        const commentIds = comments.map(({ _id }) => _id);
        await this.nftFeedComment.deleteMany({ feed: feedId });
        if (commentIds?.length) {
          await this.nftFeedCommentReaction.deleteMany({ comment: { $in: comments.map(({ _id }) => _id) } });
        }

        // delete all reactions
        await this.nftFeedReaction.deleteMany({ feed: feedId });
      }

      if (commentId) {
        await this.nftFeedComment.deleteMany({ parentComment: commentId });
        await this.nftFeedCommentReaction.deleteMany({ comment: commentId });
      }

      await job.update({ feedId, commentId });
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
    } finally {
      await job.progress(100);
    }
  }

  public async processFeedVideo(job: Queue.Job<{ items: MediaItem[]; feedId: string; feedType: 'stream' | 'nft' }>) {
    await job.progress(0);
    try {
      const { feedId, items, feedType: type } = job.data;
      await Promise.all(
        items
          .filter((item) => item.type === FEED_MEDIA_TYPE.VIDEO)
          .map((item) => FFMPEGService.processSingleFeedVideo({ feedId, item, type })),
      );
      if (type === 'stream') {
        const { creator }: any = await streamFeedModel
          .findByIdAndUpdate(feedId, {
            processing: false,
          })
          .populate('creator');
        await AwsService.getInstance().sendPostAvailable(creator.email, creator.fullName, feedId);
      } else {
        const { creator }: any = await nftFeedModel
          .findByIdAndUpdate(feedId, {
            processing: false,
          })
          .populate('creator');
        await AwsService.getInstance().sendPostAvailable(creator.email, creator.fullName, feedId);
      }
      await job.update(job.data);
      await job.progress(100);
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
      throw error;
    }
  }


  public async processVodVideo(job: Queue.Job<any>) {
    await job.progress(0);
    try {
      const { data } = job;
      await FFMPEGService.processSingleVodVideo(data);
      await vodModel
          .findByIdAndUpdate(data._id, {
            hlsUrl: AWS_CONFIG.CDN_URL.S3_BOLT_PLUS+'/'+data.folderPath+'/master.m3u8',
            thumbnail: AWS_CONFIG.CDN_URL.S3_BOLT_PLUS+'/'+data.folderPath+'/thumbnail.jpg',
            inProgress: false,
          })
      await job.update(job.data);
      await job.progress(100);
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
      throw error;
    }
  }

  public async handleStreamRecordFile(job: Queue.Job<{ streamKey: string; key: string; status: string }>) {
    await job.progress(0);
    try {
      const { streamKey, key } = job.data;
      const streamProfile: any = await this.streamProfile.findOne({ streamKey }).populate('user');

      // find stream start time
      const streamStart = await this.antmediaWebhook
        .findOne({ id: streamKey, action: ANTMEDIA_WEBHOOK_ACTION.LIVE_STREAM_STARTED })
        .sort({ createdAt: -1 })
        .limit(1);

      const newStreamObject = key.replace('.m3u8', `-${moment().format('YYYY-MM-DD_hh-mm-ss')}.m3u8`);

      // find views count
      const views = await this.track.count({
        endpoint: `/entity/${streamProfile.user.username}`,
        createdAt: { $gte: streamStart.createdAt },
      });

      // copy stream file with new name
      await this.awsService.copyObject(
        AWS_CONFIG.BUCKETS.BOLT_PLUS,
        `${AWS_CONFIG.BUCKETS.BOLT_PLUS}/${key}`,
        newStreamObject,
      );

      // delete default stream file
      await this.awsService.deleteObject(AWS_CONFIG.BUCKETS.BOLT_PLUS, key);

      let duration: any = 500;
      try {
        await timer(2000);
        // get duration of record
        duration = await getVideoDuration(`${AWS_CONFIG.CDN_URL.S3_BOLT_PLUS}/${newStreamObject}`);
      } catch (error) {
        BoltLogger.getNamedLogger('job-service').error(error);
      }

      const existingRecord = await this.streamRecord.findOne({ user: streamProfile.user._id, url: 'Not exist' });

      if (Number(duration) > 300) {
        if (existingRecord) {
          await job.update({ streamKey, key, status: 'record exist.' });

          // update stream record
          await existingRecord.updateOne({
            url: `${AWS_CONFIG.CDN_URL.S3_BOLT_PLUS}/${newStreamObject}`,
            views,
            protocol: STREAM_RECORD_TYPE.HLS,
            duration: Math.trunc(duration as number),
          });
        } else {
          await job.update({ streamKey, key, status: 'record not exist.' });

          // create stream record
          await this.streamRecord.create({
            user: streamProfile.user._id,
            url: `${AWS_CONFIG.CDN_URL.S3_BOLT_PLUS}/${newStreamObject}`,
            thumbnail: 'Not exist',
            title: streamProfile.title,
            protocol: STREAM_RECORD_TYPE.HLS,
            views,
            duration: Math.trunc(duration as number),
            streamSession: streamProfile.streamSession,
          });
        }
      } else {
        await job.update({ streamKey, key, status: 'delete record.' });
        await existingRecord.deleteOne();
      }
      await job.update({ streamKey, key, status: 'finished' });
      await job.progress(100);
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
      throw error;
    }
  }

  public async handleStreamPreviewFile(job: Queue.Job<{ streamKey: string; key: string; status: string }>) {
    await job.progress(0);
    try {
      const { streamKey, key } = job.data;
      const streamProfile: any = await this.streamProfile.findOne({ streamKey }).populate('user');
      let newPreviewObject = key;
      if (!key.includes('_finished.png')) {
        newPreviewObject = key.replace('.png', `-${moment().format('YYYY-MM-DD_hh-mm-ss')}.png`);

        // copy preview file with new name
        await this.awsService.copyObject(
          AWS_CONFIG.BUCKETS.BOLT_PLUS,
          `${AWS_CONFIG.BUCKETS.BOLT_PLUS}/${key}`,
          newPreviewObject,
        );

        // delete default preview file
        await this.awsService.deleteObject(AWS_CONFIG.BUCKETS.BOLT_PLUS, key);
      }

      await job.update({ streamKey, key, status: 'checked file name.' });

      // find existing record
      const existingRecord = await this.streamRecord.findOne({ user: streamProfile.user._id, thumbnail: 'Not exist' });

      if (existingRecord) {
        await job.update({ streamKey, key, status: 'record exist.' });

        // update stream record
        await existingRecord.updateOne({
          thumbnail: `${AWS_CONFIG.CDN_URL.S3_BOLT_PLUS}/${newPreviewObject}`,
        });
      } else {
        await job.update({ streamKey, key, status: 'record not exist.' });

        // create stream record
        await this.streamRecord.create({
          user: streamProfile.user._id,
          url: 'Not exist',
          thumbnail: `${AWS_CONFIG.CDN_URL.S3_BOLT_PLUS}/${newPreviewObject}`,
          streamSession: streamProfile.streamSession,
        });
      }
      await job.update({ streamKey, key, status: 'finished' });
      await job.progress(100);
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
      await job.update(error);
      throw error;
    }
  }

  public async generateLiveStreamDailyReport(job: Queue.Job) {
    await job.progress(0);
    try {
      const data = await SlackService.getInstance().sendDailyStreamingReport();
      await job.progress(100);
      await job.update(data);
    } catch (error) {
      await job.update(error);
      throw error;
    }
  }

  public async generateLiveStreamWeeklyReport(job: Queue.Job) {
    await job.progress(0);
    try {
      const data = await SlackService.getInstance().sendWeeklyStreamingReport();
      await job.progress(100);
      await job.update(data);
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
      await job.update(error);
      throw error;
    }
  }

  public async deleteOldStreamRecords(job: Queue.Job) {
    await job.progress(0);
    try {
      const data = await AwsService.getInstance().deleteOldStreamRecords();
      await job.progress(100);
      await job.update(data);
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
      await job.update(error);
      throw error;
    }
  }

  public async syncIGDBGameIntoCategory(job: Queue.Job<any>) {
    await job.progress(0);
    try {
      let lastSyncedCount = 0;
      while (lastSyncedCount >= 0) {
        const data = await IGDBService.Instance.syncGames();
        if (data?.length === 0) {
          job.log(`IGDB game fetch finished, count = ${lastSyncedCount}, "time = ${new Date()}`);
          console.log(`IGDB game fetch finished, count = ${lastSyncedCount}, "time = ${new Date()}`);
          lastSyncedCount = -1;
          await job.progress(100);
        } else {
          lastSyncedCount += data.length;
          await job.progress((lastSyncedCount / 300000) * 100);
          job.log(`New games fetched, count =  ${data.length}, "time = ${new Date()}`);
          console.log(`New games fetched, count =  ${data.length}, "time = ${new Date()}`);
        }
      }
      await job.progress(100);
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
      await job.update(error);
      throw error;
    }
  }

  public async refreshTrendingList(job: Queue.Job<any>) {
    await job.progress(0);
    try {
      // sync category data
      const topCategory = (await this.categoryService.getTrendingSubCategories({ limit: 1 }))?.[0];
      if (topCategory) {
        await Trending.findOneAndUpdate(
          { type: TRENDING_TYPE.CATEGORY },
          {
            entity: topCategory.id,
            streams: topCategory.streams || 0,
            views: topCategory.views || 0,
            posts: topCategory.posts || 0,
          },
          {
            upsert: true,
          },
        );
      }
      await job.progress(25);

      // sync tag data
      const tag = (await this.tagService.getTrendingTagsV2({ limit: 1 }))?.[0];
      if (tag) {
        await Trending.findOneAndUpdate(
          { type: TRENDING_TYPE.TAG },
          {
            entity: tag.id,
            streams: tag.streams || 0,
            views: tag.views || 0,
            posts: tag.feedCount || 0,
          },
          {
            upsert: true,
          },
        );
        await job.progress(50);
      }

      // sync channel data
      const channels = await channelModel.find({}).sort({ views: -1 }).limit(10);
      for (const [index, channel] of channels.entries()) {
        const channelId = channel.id;
        if (!channelId) {
          continue;
        }
        const totalViews = await trackModel.countDocuments({ endpoint: `/messages/channel/${channelId}` });
        const totalComments = await channelMessageModel.countDocuments({ channel: channelId });
        await Trending.findOneAndUpdate(
          { type: TRENDING_TYPE.CHANNEL, entity: channel.id },
          {
            order: index,
            views: totalViews || 0,
            comments: totalComments || 0,
          },
          {
            upsert: true,
          },
        );
      }

      await job.progress(75);

      // sync streamer data
      const streamers = await userModel.find({}).sort({ views: -1 }).limit(10);
      for (const [index, streamer] of streamers.entries()) {
        if (!streamer?.id) {
          continue;
        }
        const totalViews = streamer.views;
        const totalStreams = await streamRecordModel.countDocuments({ user: streamer.id });
        const totalPosts = await streamFeedModel.countDocuments({ creator: streamer.id });
        const totalComments = await streamMessageModel.countDocuments({ stream: streamer.id });
        await Trending.findOneAndUpdate(
          { type: TRENDING_TYPE.STREAMER, entity: streamer.id },
          {
            order: index,
            streams: totalStreams || 0,
            views: totalViews || 0,
            posts: totalPosts || 0,
            comments: totalComments || 0,
          },
          {
            upsert: true,
          },
        );
      }

      await job.progress(100);
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
      await job.update(error);
      throw error;
    }
  }

  public async updateRewind(job: Queue.Job<SuspendAccountDto>) {
    await job.progress(0);
    try {
      const { user, suspended } = job.data;

      if (suspended) {
        // Find online user and emit suspend event through Socket.IO
        const socket = getSocketClients().get(user);
        socket?.emit(EVENT_TYPE.SUSPEND_ACCOUNT, 'your account is suspended'); // current message is not needed, but only for testing purpose.
      }

      // Rewind the user's playback
      await this.streamRecord.updateMany(
        {
          user,
        },
        {
          deleted: suspended,
        },
      );
      await job.progress(50);
      // Disable the user's feed
      await this.streamFeeds.updateMany(
        {
          creator: user,
        },
        {
          deleted: suspended,
        },
      );
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
    } finally {
      await job.progress(100);
    }
  }

  public async resetStreamKey(job: Queue.Job<{ user: string; resetStreamKey: boolean }>) {
    await job.progress(0);
    try {
      const { user, resetStreamKey } = job.data;
      this.userService.resetStreamKey({ user, resetStreamKey });
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
    } finally {
      await job.progress(100);
    }
  }

  public async sendSuspendAccountEmail(job: Queue.Job<SuspendAccountDto>) {
    await job.progress(0);
    try {
      const { user, suspended, email, fullName, overrideEmail, emailMessage } = job.data;
      const profile = await this.userService.getUserById(user);
      if (profile) {
        await this.awsService.sendSuspendAccountEmail(
          email,
          suspended ? EMAIL_TEMPLATES.SUSPEND_ACCOUNT : EMAIL_TEMPLATES.ACTIVATE_ACCOUNT,
          fullName,
          'support@boltplus.tv',
        );
      }
    } catch (error) {
      console.log(error);
      BoltLogger.getNamedLogger('job-service').error(error);
    } finally {
      await job.progress(100);
    }
  }

  public async syncBloombergContent(job: Queue.Job<any>) {
    await job.progress(0);
    try {
      const data = await this.bloombergService.syncAllContent();
      await job.update(data);
      await job.progress(100);
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
      await job.update(error);
      throw error;
    }
  }

  public async syncIGDBTopRatedCategories(job: Queue.Job<any>) {
    await job.progress(0);
    try {
      const data = await IGDBService.Instance.fetchTopRatedGameCategories();
      await job.update(data);
      await job.progress(100);
    } catch (error) {
      BoltLogger.getNamedLogger('job-service').error(error);
      await job.update(error);
      throw error;
    }
  }
}
