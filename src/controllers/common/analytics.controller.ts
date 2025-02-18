import { NextFunction, Request, Response } from 'express';

import { AnalyticsTrackViewsDto } from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { validationMiddleware } from '_app/middlewares';

export class AnalyticsController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/analytics', loggerFactory.getNamedLogger('analytics-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/views`, validationMiddleware(AnalyticsTrackViewsDto), this.trackViews);
  }

  private trackViews = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const body = request.body as AnalyticsTrackViewsDto;
      const device = (request as any).device as string;
      const success = await this._analyticsService.trackViews({ ...body, device });
      response.send({ success });
    } catch (error) {
      next(error);
    }
  };
}
