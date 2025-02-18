import { NextFunction, Request, Response } from 'express';

import { FeedLikeDto, FeedSearchTypeDto, NFTFeedCreateDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { RequestWithUser, User } from '_app/interfaces';
import { authMiddleware, queryIdValidator, queryMiddleware, validationMiddleware } from '_app/middlewares';
import { FFMPEGService } from '_app/services';
import { getPaginator } from '_app/utils';

class NFTFeedController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/feed/nftCommunity', loggerFactory.getNamedLogger('feed-nft-controller'));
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
    this.router.post(
      `${this.path}/:id`,
      queryIdValidator('NFT Feed'),
      validationMiddleware(NFTFeedCreateDto),
      authMiddleware(),
      this.createFeed,
    );
    this.router.post(
      `${this.path}/like/:id`,
      queryIdValidator('NFT Feed'),
      validationMiddleware(FeedLikeDto),
      authMiddleware(),
      this.likeFeed,
    );
    this.router.delete(`${this.path}/:id`, queryIdValidator('Feed'), authMiddleware(), this.deleteFeed);
    this.router.get(
      `${this.path}/:id/tweets`,
      queryIdValidator('Feed'),
      queryMiddleware(FeedSearchTypeDto),
      authMiddleware(),
      this.getFeedsTweets,
    );
  }

  private getAllFeeds = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy } = request.query;
      const result = await this._feedService.getNFTFeeds(
        request.user as User,
        undefined,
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

  private getFeeds = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const communityId = request.params.id;
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy } = request.query;
      const result = await this._feedService.getNFTFeeds(
        request.user as User,
        communityId,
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

  private createFeed = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const communityId = request.params.id;
      const currentUser = request.user as User;
      const data = request.body as NFTFeedCreateDto;
      const result = await this._feedService.createNFTFeed(data, currentUser._id, communityId);
      if (data.video) {
        FFMPEGService.processFeedVideo({ originUrl: data.video, id: result.id, folder: 'nft/stream', type: 'nft' });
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
      await this._feedService.likeNFTFeed(like, feedId, currentUser._id);
      response.status(204).send();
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
}

export default NFTFeedController;
