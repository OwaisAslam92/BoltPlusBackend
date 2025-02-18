import { NextFunction, Request, Response } from 'express';

import { CleanCacheDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';

import { AdminBaseController } from './adminBase.controller';

export class CacheController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.CACHES);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/clean`, adminAuthMiddleware(), validationMiddleware(CleanCacheDto), this.cleanCache);
  }

  private cleanCache = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { key, all = false } = request.body as CleanCacheDto;
      if (all) {
        await this._redisService.clean();
      } else if (key) {
        await this._redisService.cleanValue(key);
      }
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
