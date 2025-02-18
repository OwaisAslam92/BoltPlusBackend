import { NextFunction, Request, Response } from 'express';

import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

export class V2LiveController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/v2/live', loggerFactory.getNamedLogger('v2-live-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}`, authMiddleware(), this.getLiveChannels);
    this.router.get(`${this.path}/featured`, authMiddleware(), this.getFeaturedStreamers);
    this.router.get(`${this.path}/viewers/:id`, authMiddleware(), this.getLiveViewersByChannel);
    // boltos.ai landing page carousel
    this.router.get(`${this.path}/public`, this.getFeaturedStreamers);
  }

  private getLiveChannels = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request?.user as User;
      const streamers = await this._userService.getLiveStreamers(1, 10, currentUser);
      const channels = await this._channelService.getLiveChannelsV2(1, 10);
      response.send([...streamers.data, ...channels.data]);
    } catch (error) {
      next(error);
    }
  };

  private getFeaturedStreamers = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const pageParams = getPaginator(request);
      const data = await this._userService.getFeaturedLives(pageParams);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getLiveViewersByChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const count = this._liveStreamService.getLiveViewsByChannel(request.params?.id as string);
      response.send({ count: count || 0 });
    } catch (error) {
      next(error);
    }
  };
}
