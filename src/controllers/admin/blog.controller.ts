import { NextFunction, Request, Response } from 'express';

import { BlogCategoryDto, BlogDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { AdminUser, RequestWithUser } from '_app/interfaces';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class BlogController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.BLOGS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/categories/`, adminAuthMiddleware(), this.getCategories);
    this.router.get(`${this.path}/categories/:id`, adminAuthMiddleware(), this.getCategory);
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getBlogs);
    this.router.get(`${this.path}/:id`, adminAuthMiddleware(), this.getBlog);
    this.router.post(`${this.path}/`, adminAuthMiddleware(), validationMiddleware(BlogDto), this.createBlog);
    this.router.post(
      `${this.path}/categories`,
      adminAuthMiddleware(),
      validationMiddleware(BlogCategoryDto),
      this.createCategory,
    );
    this.router.put(`${this.path}/:id`, adminAuthMiddleware(), validationMiddleware(BlogDto), this.updateBlog);
    this.router.put(
      `${this.path}/categories/:id`,
      adminAuthMiddleware(),
      validationMiddleware(BlogCategoryDto),
      this.updateCategory,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteBlog);
    this.router.delete(`${this.path}/categories/:id`, adminAuthMiddleware(), this.deleteCategory);
  }

  private getBlog = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const blogId = request.params.id;
      const data = await this._blogService.getBlog(blogId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getBlogs = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = 'createdAt', orderDirection = 'desc', categories = [] } = request.query;
      const data = await this._blogService.getBlogs(
        limit,
        page,
        skip,
        query,
        orderBy.toString(),
        orderDirection as string,
        'admin',
        categories as string[],
      );
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createBlog = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const blogData: BlogDto = request.body;
    const currentUser = request.user as AdminUser;
    try {
      const data = await this._blogService.createBlog(blogData, currentUser);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateBlog = async (request: Request, response: Response, next: NextFunction) => {
    const blogId = request.params.id;
    const blogData: BlogDto = request.body;
    try {
      const data = await this._blogService.updateBlog(blogId, blogData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteBlog = async (request: Request, response: Response, next: NextFunction) => {
    const blogId = request.params.id;
    try {
      const data = await this._blogService.deleteBlog(blogId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getCategory = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const categoryId = request.params.id;
      const data = await this._blogService.getCategory(categoryId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryData: BlogCategoryDto = request.body;
    try {
      const data = await this._blogService.createCategory(categoryData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getCategories = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._blogService.getCategories(limit, page, skip, query, orderBy.toString(), 'admin');
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryId = request.params.id;
    const categoryData: BlogCategoryDto = request.body;
    try {
      const data = await this._blogService.updateCategory(categoryId, categoryData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteCategory = async (request: Request, response: Response, next: NextFunction) => {
    const categoryId = request.params.id;
    try {
      const data = await this._blogService.deleteCategory(categoryId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default BlogController;
