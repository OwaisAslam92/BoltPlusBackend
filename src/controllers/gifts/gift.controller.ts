import { NextFunction, Request, Response } from 'express';

import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { authMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

class GiftController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/gifts', loggerFactory.getNamedLogger('gift-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, authMiddleware(), this.getGifts);
  }

  private getGifts = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const result = await this._giftService.getGifts(limit, page, skip, query);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };
}

export default GiftController;
