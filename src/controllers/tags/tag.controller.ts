import { NextFunction, Request, Response } from 'express';

import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';

class TagController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/trending-tags', loggerFactory.getNamedLogger('tag-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, this.getTrendingTags);
  }

  private getTrendingTags = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._tagService.getTrendingTags();
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default TagController;
