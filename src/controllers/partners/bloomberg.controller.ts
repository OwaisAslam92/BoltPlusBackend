import { NextFunction, Request, Response } from 'express';

import { LoggerFactory } from '_app/factories';

import { BaseController } from './base.controller';

export class BloomBergController extends BaseController {
  constructor(loggerFactory: LoggerFactory) {
    super('bloomberg', loggerFactory);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/raw`, this.getPartnerRawContent);
    this.router.get(`${this.path}/:slug`, this.getPartnerChannelData);
  }

  private getPartnerRawContent = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const res = await this._bloombergService.getRawBloombergContent(request?.query?.url as string);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private getPartnerChannelData = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const slug = request.params.slug;
      const res = await this._bloombergService.getBloombergChannel({ slug });
      response.send(res);
    } catch (error) {
      next(error);
    }
  };
}
