import { NextFunction, Request, Response } from 'express';

import { FeedSearchTypeDto, TrendingChannelBulkDto, TrendingChannelDto } from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller, User } from '_app/interfaces';
import { RequestWithUser } from '_app/interfaces';
import { authMiddleware, queryIdValidator, queryMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

class TrendingController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/trendings', loggerFactory.getNamedLogger('trending-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/streamers`, authMiddleware(), this.getTrendingStreamers);
    this.router.get(`${this.path}/nftProfiles`, authMiddleware(), this.getTrendingNftProfiles);
    this.router.get(`${this.path}/channels`, authMiddleware(), this.getTrendingChannels);
    this.router.get(`${this.path}/radioStations`, authMiddleware(), this.getTrendingRadioStations);
  }

  private getTrendingStreamers = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const data = await this._userService.getTrendingStreamers(currentUser);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getTrendingNftProfiles = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const data = await this._nftProfileService.getTrendingNftProfiles();
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getTrendingChannels = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { limit } = request.query as any;
      const data = await this._channelService.getTrendingChannelsV2(Number(limit));
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getTrendingRadioStations = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { limit } = getPaginator(request);
      const data = await this._radioStationService.getTrendingRadioStations(limit);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default TrendingController;
