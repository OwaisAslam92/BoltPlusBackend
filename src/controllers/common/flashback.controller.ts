import { NextFunction, Request, Response } from 'express';

import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';

export class FlashbackController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/flashback', loggerFactory.getNamedLogger('flashback-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/:id`, this.getFlashback);
  }

  private getFlashback = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const username = request?.params?.id as string;
      const data = await this._analyticsService.getFlashback2023(username?.toLowerCase());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}
