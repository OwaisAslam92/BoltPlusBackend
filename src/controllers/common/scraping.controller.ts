import { NextFunction, Request, Response } from 'express';

import { REDIS_KEYS } from '_app/config';
import { ScrapingDto } from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { authMiddleware, validationMiddleware } from '_app/middlewares';

class ScrapingController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/scraping', loggerFactory.getNamedLogger('scraping-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/meta`, validationMiddleware(ScrapingDto), authMiddleware(), this.getMetaData);
  }

  private getMetaData = async (request: Request, response: Response, next: NextFunction) => {
    const { url } = request.body as ScrapingDto;
    const redisKey = REDIS_KEYS.SCRAPING_CACHE_PREFIX + url;
    try {
      const cached = await this._redisService.getValue(redisKey);
      if (cached) {
        response.send(cached);
        return;
      }

      const data = await this._srcapingService.scrapeUrl(url);
      let expireTime = 60 * 60 * 24 * 30; // a month
      if (data?.url?.includes('youtube.com')) {
        expireTime = 60 * 60 * 6; // 6 hours
      }

      if (data) {
        this._redisService.setValue(redisKey, data, expireTime);
      }

      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default ScrapingController;
