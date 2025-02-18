import { NextFunction, Request, Response } from 'express';

import { REDIS_KEYS } from '_app/config';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { authMiddleware } from '_app/middlewares';

class OpeanseaController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/opensea', loggerFactory.getNamedLogger('opensea-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/collection/:slug`, this.getCollection);
  }

  private getCollection = async (request: Request, response: Response, next: NextFunction) => {
    const slug = request.params.slug;
    try {
      const data = await this._openseaService.getCollectionBySlug(slug);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default OpeanseaController;
