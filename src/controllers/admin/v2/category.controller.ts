import { NextFunction, Request, Response } from 'express';

import { CategoryDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from '../adminBase.controller';

export class V2CategoryController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.CATEGORIES, 'v2');
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getCategories);
    this.router.post(`${this.path}/`, adminAuthMiddleware(), validationMiddleware(CategoryDto), this.createCategory);
    this.router.put(`${this.path}/:id`, adminAuthMiddleware(), validationMiddleware(CategoryDto), this.updateCategory);
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteCategory);
    this.router.put(`${this.path}/order/:id`, adminAuthMiddleware(), this.updateCategoryOrder);
  }

  private getCategories = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { orderBy = '' } = request.query;
      const data = await this._categoryService.getCategoriesV2({ admin: true });
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryData: CategoryDto = request.body;
    try {
      const data = await this._categoryService.createCategoryV2(categoryData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryId = request.params.id;
    const categoryData: CategoryDto = request.body;
    try {
      const data = await this._categoryService.updateCategoryV2(categoryId, categoryData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateCategoryOrder = async (request: Request, response: Response, next: NextFunction) => {
    const categoryId = request.params.id;
    const { order } = request.body;
    try {
      const data = await this._categoryService.updateCategoryOrderV2(categoryId, order);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryId = request.params.id;
    try {
      const data = await this._categoryService.deleteCategoryV2(categoryId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}
