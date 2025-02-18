import { NextFunction, Request, Response } from 'express';

import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { authMiddleware, paramsValidator } from '_app/middlewares';
import { getPaginator } from '_app/utils';

export class CollectionController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/collections', loggerFactory.getNamedLogger('collections-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/:slug`, authMiddleware(), this.getCollectionInfo);
    this.router.get(`${this.path}/:slug/channels`, authMiddleware(), this.getChannels);
    this.router.get(`${this.path}/:slug/streamers`, authMiddleware(), this.getStreamers);
    this.router.get(`${this.path}/:slug/rewinds`, authMiddleware(), this.getRewinds);
  }

  private getCollectionInfo = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { slug } = request.params;
      const data = await this._categoryService.getCollectionBySlug({ slug });
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getChannels = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { slug } = request.params;
      const { page, skip, limit } = getPaginator(request);
      const data = await this._categoryService.getChannelsByCollection({ slug, page, skip, limit });
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getStreamers = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { slug } = request.params;
      const { page, skip, limit } = getPaginator(request);
      const data = await this._categoryService.getLiveStreamersByCollection({ page, skip, limit, slug });
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getRewinds = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { slug } = request.params;
      const { page, skip, limit } = getPaginator(request);
      const data = await this._categoryService.getRewindsByCollection({ page, skip, limit, slug });
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}
