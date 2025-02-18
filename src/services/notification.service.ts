import { EntityType, NotificationType, NotifierType } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { FeedCommentReaction, FeedReaction, User } from '_app/interfaces';
import { BaseService } from '_app/interfaces/baseService.interface';
import {
  channelFollowModel,
  channelModel,
  notificationModel,
  streamFeedCommentModel,
  streamFeedModel,
  streamProfileModel,
  userFollowModel,
  userModel,
} from '_app/models';
import { DraftUtils, NotificationUtils } from '_app/utils';

export class NotificationService extends BaseService {
  private defaultValues = { read: false, archived: false, sent: false };
  static _sharedInstance: NotificationService = null;
  private user = userModel;
  private streamFeed = streamFeedModel;
  private streamFeedComment = streamFeedCommentModel;
  private notification = notificationModel;
  private userFollow = userFollowModel;
  private channelFollow = channelFollowModel;
  private streamProfile = streamProfileModel;
  private channel = channelModel;

  constructor() {
    super('notification-service');
  }

  static getInstance() {
    if (!NotificationService._sharedInstance) {
      NotificationService._sharedInstance = new NotificationService();
    }
    return NotificationService._sharedInstance;
  }

  public async getUserNotifications(userId: string, read: boolean | 'all', page: number, skip: number, limit: number) {
    let query = this.notification
      .find({ receiver: userId, archived: false })
      .populate('sender')
      .populate('entity')
      .populate('parentEntity')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    if (read !== 'all') {
      const readStatusQuery = this.notification.find({ read });
      query = query.merge(readStatusQuery);
    }

    const total = await this.notification.find().merge(query).skip(0).limit(null).countDocuments();
    const notifications = await query;
    return {
      data: NotificationUtils.mapNotificationMessages(notifications.map((item) => item.toJSON()) as any),
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getNotificationUnreadCount(userId: string) {
    const count = await this.notification.countDocuments({ receiver: userId, archived: false, read: false });
    return count;
  }

  public async markAsReadNotification(userId: string, notificationId: string, read: boolean) {
    try {
      if (await this.notification.updateOne({ receiver: userId, _id: notificationId }, { read })) {
        return;
      }
      throw new HttpException(400, 'Failed to mark as read the notificaiton');
    } catch (error) {
      throw new HttpException(400, 'Failed to mark as read the notificaiton');
    }
  }

  public async markAsReadAllNotification(userId: string) {
    try {
      if (await this.notification.updateMany({ receiver: userId }, { read: true })) {
        return;
      }
      throw new HttpException(400, 'Failed to mark as read all the notificaiton');
    } catch (error) {
      throw new HttpException(400, 'Failed to mark as read all the notificaiton');
    }
  }

  public async saveUserFollowNotification(leaderId: string, user: string) {
    try {
      await this.notification.create({
        ...this.defaultValues,
        type: NotificationType.USER_FOLLOW,
        entityType: EntityType.USER,
        entity: user,
        receiverType: NotifierType.USER,
        receiver: leaderId,
        senderType: NotifierType.USER,
        sender: user,
      });
    } catch (error) {
      this.logger.error(error);
    }
  }

  // the user has been mentioned on the stream feed post
  public async saveStreamFeedNotification(user: User, feedId: string) {
    try {
      const feed = await this.streamFeed.findById(feedId);
      // mention on stream feed post
      const { mentions = [] } = DraftUtils.getDraftObjects(feed.draftContent || '');
      mentions.forEach(async (mention) => {
        const receiver = await this.user.findOne({ username: mention });
        await this.notification.create({
          ...this.defaultValues,
          type: NotificationType.STREAM_FEED_MENTION,
          entityType: EntityType.STREAM_FEED,
          entity: feed?.id,
          receiverType: NotifierType.USER,
          receiver: receiver?.id,
          senderType: NotifierType.USER,
          sender: user?.id,
        });
      });
    } catch (error) {
      this.logger.error(error);
    }
  }

  // the user has been mentioned on the stream feed post comment
  public async saveStreamFeedCommentNotification(user: User, feedId: string, commentId: string) {
    try {
      const feed = await this.streamFeed.findById(feedId);
      const comment = await this.streamFeedComment.findById(commentId);
      if (!feed || !comment) {
        return;
      }

      const { mentions = [] } = DraftUtils.getDraftObjects(comment.draftContent || '');
      if (mentions.length) {
        mentions.forEach(async (mention) => {
          const receiver = await this.user.findOne({ username: mention });
          await this.notification.create({
            ...this.defaultValues,
            type: NotificationType.STREAM_FEED_COMMENT_MENTION,
            entityType: EntityType.STREAM_FEED_COMMENT,
            entity: commentId,
            parentEntityType: EntityType.STREAM_FEED,
            parentEntity: feedId,
            receiverType: NotifierType.USER,
            receiver: receiver?.id,
            senderType: NotifierType.USER,
            sender: user?.id,
          });
        });
      } else if (feed.creator !== user.id) {
        await this.notification.create({
          ...this.defaultValues,
          type: NotificationType.STREAM_FEED_COMMENT,
          entityType: EntityType.STREAM_FEED_COMMENT,
          entity: commentId,
          parentEntityType: EntityType.STREAM_FEED,
          parentEntity: feedId,
          receiverType: NotifierType.USER,
          receiver: feed.creator,
          senderType: NotifierType.USER,
          sender: user?.id,
        });
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  public async saveStreamFeedReaction(user: User, feedId: string, reaction: FeedReaction) {
    try {
      const feed = await this.streamFeed.findById(feedId);
      if (!feed || user.id === feed.creator) {
        return;
      }
      await this.notification.create({
        ...this.defaultValues,
        type: NotificationType.STREAM_FEED_REACTION,
        entityType: EntityType.STREAM_FEED_REACTION,
        entity: reaction.id,
        parentEntityType: EntityType.STREAM_FEED,
        parentEntity: feedId,
        receiverType: NotifierType.USER,
        receiver: feed?.creator,
        senderType: NotifierType.USER,
        sender: user.id,
      });
    } catch (error) {
      this.logger.error(error);
    }
  }

  public async saveStreamFeedCommentReaction(user: User, commentId: string, commentReaction: FeedCommentReaction) {
    try {
      const comment = await this.streamFeedComment.findById(commentId);
      if (!comment || user.id === comment?.id) {
        return;
      }
      await this.notification.create({
        ...this.defaultValues,
        type: NotificationType.STREAM_FEED_COMMENT_REACTION,
        entityType: EntityType.STREAM_FEED_COMMENT_REACTION,
        entity: commentReaction.id,
        parentEntityType: EntityType.STREAM_FEED_COMMENT,
        parentEntity: commentReaction.comment,
        receiverType: NotifierType.USER,
        receiver: comment.creator,
        senderType: NotifierType.USER,
        sender: user.id,
      });
    } catch (error) {
      this.logger.error(error);
    }
  }

  public async saveLiveEvent(user: string) {
    try {
      const followers = await this.userFollow.find({ leader: user });
      await this.notification.create(
        followers.map(({ user: follower }) => ({
          ...this.defaultValues,
          type: NotificationType.STREAM_LIVE,
          entityType: EntityType.USER,
          entity: user,
          receiverType: NotifierType.USER,
          receiver: follower,
          senderType: NotifierType.USER,
          sender: user,
        })),
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  public async saveChannelLive(channelId: string) {
    try {
      const followers = await this.channelFollow.find({ channel: channelId });
      await this.notification.create(
        followers.map(({ user: follower }) => ({
          ...this.defaultValues,
          type: NotificationType.CHANNEL_LIVE,
          entityType: EntityType.CHANNEL,
          entity: channelId,
          receiverType: NotifierType.USER,
          receiver: follower,
          senderType: NotifierType.CHANNEL,
          sender: channelId,
        })),
      );
    } catch (error) {
      this.logger.error(error);
    }
  }
}
