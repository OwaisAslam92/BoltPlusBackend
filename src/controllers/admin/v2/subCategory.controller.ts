import { NextFunction, Request, Response } from 'express';

import { SubCategoryDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from '../adminBase.controller';

export class V2SubCategoryController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.SUB_CATEGORIES, 'v2');
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getSubCategories);
    this.router.post(
      `${this.path}/`,
      adminAuthMiddleware(),
      validationMiddleware(SubCategoryDto),
      this.createSubCategory,
    );
    this.router.put(
      `${this.path}/:id`,
      adminAuthMiddleware(),
      validationMiddleware(SubCategoryDto),
      this.updateCategory,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteCategory);
  }

  private getSubCategories = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, ...query } = getPaginator(request);
      const data = await this._categoryService.getSubCategoriesV2({ page, skip, limit, query, admin: true });
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createSubCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryData: SubCategoryDto = request.body;
    try {
      const data = await this._categoryService.createSubCategoryV2(categoryData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryId = request.params.id;
    const categoryData: SubCategoryDto = request.body;
    try {
      const data = await this._categoryService.updateSubCategoryV2(categoryId, categoryData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryId = request.params.id;
    try {
      const data = await this._categoryService.deleteSubCategoryV2(categoryId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}
