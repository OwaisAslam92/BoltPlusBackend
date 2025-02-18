import { NextFunction, Request, Response } from 'express';

import { CategoryOrderDto, ChannelCategoryDto } from '_app/dtos/channelCategory.dto';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class CategoryController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.CATEGORIES);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getCategories);
    this.router.post(
      `${this.path}/`,
      adminAuthMiddleware(),
      validationMiddleware(ChannelCategoryDto),
      this.createCategory,
    );
    this.router.put(
      `${this.path}/:id`,
      adminAuthMiddleware(),
      validationMiddleware(ChannelCategoryDto),
      this.updateCategory,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteCategory);
    this.router.put(
      `${this.path}/order/:id`,
      adminAuthMiddleware(),
      validationMiddleware(CategoryOrderDto),
      this.updateCategoryOrder,
    );
  }

  private getCategories = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._categoryService.getCategories(limit, page, skip, query, orderBy.toString(), 'admin');
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryData: ChannelCategoryDto = request.body;
    try {
      const data = await this._categoryService.createCategory(categoryData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryId = request.params.id;
    const categoryData: ChannelCategoryDto = request.body;
    try {
      const data = await this._categoryService.updateCategory(categoryId, categoryData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateCategoryOrder = async (request: Request, response: Response, next: NextFunction) => {
    const categoryId = request.params.id;
    const { order }: CategoryOrderDto = request.body;
    try {
      const data = await this._categoryService.updateCategoryOrder(categoryId, order);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryId = request.params.id;
    try {
      const data = await this._categoryService.deleteCategory(categoryId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default CategoryController;
