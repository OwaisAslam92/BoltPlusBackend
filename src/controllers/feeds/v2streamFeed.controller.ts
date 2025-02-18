import { NextFunction, Response } from 'express';

import { FeedReactionDto, FeedSearchTypeDto, ReboltDto, StreamFeedCreateDto } from '_app/dtos';
import { FEED_MEDIA_TYPE } from '_app/enums';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, StreamFeed } from '_app/interfaces';
import { RequestWithUser, User } from '_app/interfaces';
import { BoltPartialJobs } from '_app/jobs';
import { authMiddleware, queryIdValidator, queryMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

export class V2StreamFeedController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/v2/feed/stream', loggerFactory.getNamedLogger('v2-feed-stream-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, queryMiddleware(FeedSearchTypeDto), authMiddleware(), this.getFeeds);
    this.router.post(`${this.path}/`, validationMiddleware(StreamFeedCreateDto), authMiddleware(), this.createFeed);
    this.router.delete(`${this.path}/:id`, queryIdValidator('Feed'), authMiddleware(), this.deleteFeed);
    this.router.get(
      `${this.path}/detail/:id`,
      queryIdValidator('Feed'),
      queryMiddleware(FeedSearchTypeDto),
      authMiddleware(),
      this.getFeedDetailsById,
    );
    this.router.get(
      `${this.path}/:id`,
      queryIdValidator('Feed'),
      queryMiddleware(FeedSearchTypeDto),
      authMiddleware(),
      this.getFeedsByChannel,
    );
    this.router.get(
      `${this.path}/:id/tweets`,
      queryIdValidator('Feed'),
      queryMiddleware(FeedSearchTypeDto),
      authMiddleware(),
      this.getFeedsTweets,
    );
    this.router.post(
      `${this.path}/:id/reaction`,
      queryIdValidator('Feed'),
      validationMiddleware(FeedReactionDto),
      authMiddleware(),
      this.addFeedReaction,
    );
    this.router.delete(
      `${this.path}/:id/reaction`,
      queryIdValidator('Feed'),
      validationMiddleware(FeedReactionDto),
      authMiddleware(),
      this.removeFeedReaction,
    );
    this.router.get(
      `${this.path}/:id/reaction/users`,
      queryIdValidator('Feed'),
      queryMiddleware(FeedReactionDto),
      authMiddleware(),
      this.getReactionUsers,
    );
    this.router.post(
      `${this.path}/rebolt/:id/`,
      queryIdValidator('Feed'),
      queryMiddleware(ReboltDto),
      authMiddleware(),
      this.rebolt,
    );
    this.router.delete(`${this.path}/rebolt/:id/`, queryIdValidator('Feed'), authMiddleware(), this.removeRebolt);
  }

  private getFeeds = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy } = request.query;
      const result = await this._feedService.getStreamFeedsV2(request.user as User, limit, page);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getFeedsByChannel = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const channelId = request.params.id;
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy } = request.query;
      const result = await this._feedService.getStreamFeedsByChannel(
        request.user as User,
        channelId,
        limit,
        page,
        skip,
        query,
        orderBy as string,
      );
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getFeedDetailsById = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const feedId = request.params.id;
      const result = await this._feedService.getStreamFeedByIdV2(request.user as User, feedId);
      if (result) {
        response.send(result);
      } else {
        next(new NotFoundException('Feed'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getFeedsTweets = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { limit, pageToken } = getPaginator(request);
      const channel = await this._channelService.getChannel(request.params.id, null);
      if (channel?.twitterId) {
        const twit = await this._twitterService.getTweetsById(channel.twitterId, limit, pageToken);
        response.send(twit);
      } else {
        next(new NotFoundException('Tweets'));
      }
    } catch (error) {
      next(error);
    }
  };

  private createFeed = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const data = request.body as StreamFeedCreateDto;
      const result = await this._feedService.createStreamFeed2(data, currentUser._id);
      const hasVideo = result.items?.some((item) => item.type === FEED_MEDIA_TYPE.VIDEO);
      if (hasVideo) {
        BoltPartialJobs.processFeedVideo({
          items: result.items,
          feedId: result.id,
          feedType: 'stream',
        });
      }
      result.processing = hasVideo;

      this._notificationService.saveStreamFeedNotification(currentUser, result.id);

      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private addFeedReaction = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { type } = request.body as FeedReactionDto;
      const feedId = request.params.id;
      const reaction = await this._feedService.addStreamFeedReaction(type, feedId, currentUser._id);
      this._notificationService.saveStreamFeedReaction(currentUser, feedId, reaction);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private removeFeedReaction = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { type } = request.body as FeedReactionDto;
      const feedId = request.params.id;
      await this._feedService.removeStreamFeedReaction(type, feedId, currentUser._id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private deleteFeed = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const feedId = request.params.id;
      const user = request.user as User;
      await this._feedService.deleteStreamFeed(feedId, user._id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private getReactionUsers = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const feedId = request.params.id;
      const { type } = (request.query as any) as FeedReactionDto;
      const res = await this._feedService.getStreamFeedReactionUsers(feedId, type);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private rebolt = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const feedId = request.params.id;
      const user = request.user as User;
      const data = request.body as ReboltDto;
      await this._feedService.reboltStreamFeed(feedId, user, data);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private removeRebolt = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const feedId = request.params.id;
      const user = request.user as User;
      await this._feedService.removeReboltStreamFeed(feedId, user);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
