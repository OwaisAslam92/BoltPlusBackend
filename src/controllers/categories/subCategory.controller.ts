import { NextFunction, Request, Response } from 'express';

import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { authMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

export class SubCategoryController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/subCategories', loggerFactory.getNamedLogger('sub-categories-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, authMiddleware(), this.getCategories);
  }

  private getCategories = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, ...query } = getPaginator(request);
      const data = await this._categoryService.getSubCategoriesV2({ page, skip, limit, admin: false, query });
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}
