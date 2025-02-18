import { NextFunction, Request, Response } from 'express';

import { FeedReactionDto, FeedSearchTypeDto, NFTFeedCreateDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { RequestWithUser, User } from '_app/interfaces';
import { authMiddleware, queryIdValidator, queryMiddleware, validationMiddleware } from '_app/middlewares';
import { FFMPEGService } from '_app/services';
import { getPaginator } from '_app/utils';

export class V2NFTFeedController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/v2/feed/nftCommunity', loggerFactory.getNamedLogger('v2-feed-nft-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, queryMiddleware(FeedSearchTypeDto), authMiddleware(), this.getAllFeeds);
    this.router.get(
      `${this.path}/:id`,
      queryIdValidator('NFT Feed'),
      queryMiddleware(FeedSearchTypeDto),
      authMiddleware(),
      this.getFeeds,
    );
    this.router.get(
      `${this.path}/detail/:id`,
      queryIdValidator('Feed'),
      queryMiddleware(FeedSearchTypeDto),
      authMiddleware(),
      this.getFeedDetailsById,
    );
    this.router.post(
      `${this.path}/:id`,
      queryIdValidator('NFT Community Feed'),
      validationMiddleware(NFTFeedCreateDto),
      authMiddleware(),
      this.createFeed,
    );
    this.router.delete(`${this.path}/:id`, queryIdValidator('Feed'), authMiddleware(), this.deleteFeed);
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
  }

  private getAllFeeds = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { page, limit } = getPaginator(request);
      const result = await this._feedService.getNFTFeedsV2(request.user as User, limit, page);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getFeeds = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const communityId = request.params.id;
      const { page, limit } = getPaginator(request);
      const result = await this._feedService.getNFTFeedsByCommunityV2(request.user as User, communityId, limit, page);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getFeedDetailsById = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const feedId = request.params.id;
      const result = await this._feedService.getNftFeedByIdV2(request.user as User, feedId);
      if (result) {
        response.send(result);
      } else {
        next(new NotFoundException('Feed'));
      }
    } catch (error) {
      next(error);
    }
  };

  private createFeed = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const communityId = request.params.id;
      const currentUser = request.user as User;
      const data = request.body as NFTFeedCreateDto;
      const result = await this._feedService.createNFTFeed(data, currentUser._id, communityId);
      if (data.video) {
        FFMPEGService.processFeedVideo({ originUrl: data.video, id: result.id, folder: 'feed/nft', type: 'nft' });
      }
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private deleteFeed = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const feedId = request.params.id;
      const currentUser = request.user as User;
      await this._feedService.deleteNFTFeed(feedId, currentUser._id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private getFeedsTweets = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { limit, pageToken } = getPaginator(request);
      const nft = await this._nftProfileService.getNftCreator(request.params.id);
      const openseaData = await this._openseaService.getCollectionBySlug(nft.slug);
      if (openseaData.collection?.twitter_username) {
        const twit = await this._twitterService.getTweetsById(
          openseaData.collection?.twitter_username,
          limit,
          pageToken,
        );
        response.send(twit);
      } else {
        next(new NotFoundException('Tweets'));
      }
    } catch (error) {
      next(error);
    }
  };

  private addFeedReaction = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { type } = request.body as FeedReactionDto;
      const feedId = request.params.id;
      await this._feedService.addNftFeedReaction(type, feedId, currentUser._id);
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
      await this._feedService.removeNftFeedReaction(type, feedId, currentUser._id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private getReactionUsers = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const feedId = request.params.id;
      const { type } = (request.query as any) as FeedReactionDto;
      const res = await this._feedService.getNftFeedReactionUsers(feedId, type);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };
}
