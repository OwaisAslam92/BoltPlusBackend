import { NextFunction, Request, Response } from 'express';

import { OPEN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { apiTokenMiddleware } from '_app/middlewares';

import { BaseController } from './base.controller';

export class ChannelController extends BaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, OPEN_ENDPOINT.CHANNELS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/linear`, this.getChannelsForEngine);
  }

  private getChannelsForEngine = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._channelService.getChannelsForEngine();
      response.send(data);
    } catch (error) {
      this.logger.error(error);
      next(error);
    }
  };
}
