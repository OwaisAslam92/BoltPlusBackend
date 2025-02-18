import { NextFunction, Response } from 'express';

import { FeedLikeDto, FeedSearchTypeDto, StreamFeedCreateDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { RequestWithUser, User } from '_app/interfaces';
import { authMiddleware, queryIdValidator, queryMiddleware, validationMiddleware } from '_app/middlewares';
import { FFMPEGService } from '_app/services';
import { getPaginator } from '_app/utils';

class StreamFeedController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/feed/stream', loggerFactory.getNamedLogger('feed-stream-controller'));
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
      `${this.path}/like/:id`,
      queryIdValidator('Feed'),
      queryMiddleware(FeedLikeDto),
      authMiddleware(),
      this.likeFeed,
    );
  }

  private getFeeds = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy } = request.query;
      const result = await this._feedService.getStreamFeeds(
        request.user as User,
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
      const result = await this._feedService.getStreamFeedById(request.user as User, feedId);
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
      const result = await this._feedService.createStreamFeed(data, currentUser._id);
      if (data.video) {
        FFMPEGService.processFeedVideo({ originUrl: data.video, id: result.id, folder: 'feed/stream', type: 'stream' });
      }
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private likeFeed = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { like = true } = request.body as FeedLikeDto;
      const feedId = request.params.id;
      await this._feedService.likeStreamFeed(like, feedId, currentUser._id);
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
}

export default StreamFeedController;
