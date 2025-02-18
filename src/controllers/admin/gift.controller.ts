import { NextFunction, Request, Response } from 'express';

import { GiftDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class GiftController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.GIFT);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getGifts);
    this.router.post(`${this.path}/`, adminAuthMiddleware(), validationMiddleware(GiftDto), this.createGift);
    this.router.put(`${this.path}/:id`, adminAuthMiddleware(), validationMiddleware(GiftDto), this.updateGift);
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteGift);
  }

  private getGifts = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._giftService.getGifts(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createGift = async (request: Request, response: Response, next: NextFunction) => {
    const giftData: GiftDto = request.body;
    try {
      const data = await this._giftService.createGift(giftData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateGift = async (request: Request, response: Response, next: NextFunction) => {
    const giftId = request.params.id;
    const giftData: GiftDto = request.body;
    try {
      const data = await this._giftService.updateGift(giftId, giftData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteGift = async (request: Request, response: Response, next: NextFunction) => {
    const giftId = request.params.id;
    try {
      const data = await this._giftService.deleteGift(giftId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default GiftController;
