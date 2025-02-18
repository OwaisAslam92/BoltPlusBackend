import { NextFunction, Request, Response } from 'express';

import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';

export class DiscoverController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/discover', loggerFactory.getNamedLogger('discover-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/browse`, this.getDiscover);
    this.router.get(`${this.path}/trends`, this.getTrends);
  }

  private getDiscover = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const result: any = await this._categoryService.getCategoriesV2();

      if (!result) {
        throw new HttpException(404, 'No search results.');
      }

      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getTrends = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const result = await this._trendingService.getTrendingList();
      response.send(result);
    } catch (error) {
      next(error);
    }
  };
}
