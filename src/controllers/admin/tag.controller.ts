import { NextFunction, Request, Response } from 'express';

import { AddTrendingTagDto, TagDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class TagController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.TAGS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getTags);
    this.router.post(`${this.path}/`, adminAuthMiddleware(), validationMiddleware(TagDto), this.createTag);
    this.router.post(
      `${this.path}/trending-tag`,
      adminAuthMiddleware(),
      validationMiddleware(AddTrendingTagDto),
      this.addTrendingTag,
    );
  }

  private getTags = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._tagService.getTags(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createTag = async (request: Request, response: Response, next: NextFunction) => {
    const tagData: TagDto = request.body;
    try {
      const data = await this._tagService.createTag(tagData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private addTrendingTag = async (request: Request, response: Response, next: NextFunction) => {
    const tagData: AddTrendingTagDto = request.body;
    try {
      const data = await this._tagService.addToTrendingTag(tagData.tagId, tagData.order);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default TagController;
