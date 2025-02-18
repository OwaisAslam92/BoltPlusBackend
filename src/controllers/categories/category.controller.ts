import { NextFunction, Request, Response } from 'express';

import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { authMiddleware, queryIdValidator } from '_app/middlewares';
import { getPaginator } from '_app/utils';

export class CategoryController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/categories', loggerFactory.getNamedLogger('categories-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, authMiddleware(), this.getCategories);
    this.router.get(`${this.path}/sub/`, queryIdValidator('Category'), authMiddleware(), this.getSubCategories);
  }

  private getCategories = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._categoryService.getCategoriesV2({});
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getSubCategories = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const search = request.query?.search || '';
      const data = await this._categoryService.getSubCategoriesV2({ page, skip, limit, search, admin: false });
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}
