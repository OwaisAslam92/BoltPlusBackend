import { NextFunction, Request, Response } from 'express';

import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { getPaginator } from '_app/utils';

class BlogController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/blogs', loggerFactory.getNamedLogger('blog-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/categories/`, this.getCategories);
    this.router.get(`${this.path}/categories/:id`, this.getCategoryBlogs);
    this.router.get(`${this.path}/`, this.getBlogs);
    this.router.get(`${this.path}/latest`, this.getLatestBlogs);
    this.router.get(`${this.path}/highlights`, this.getHighlightBlogs);
    this.router.get(`${this.path}/:id`, this.getBlog);
  }

  private getCategories = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._blogService.getCategories(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getCategoryBlogs = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const categoryId = request.params.id;
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._blogService.getCategoryBlogs(categoryId, limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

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
      const { orderBy = '', orderDirection = 'desc', categories = [] } = request.query;
      const data = await this._blogService.getBlogs(
        limit,
        page,
        skip,
        query,
        orderBy.toString(),
        orderDirection as string,
        'public',
        categories as string[],
      );
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getLatestBlogs = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._blogService.getLatestBlogs();
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getHighlightBlogs = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._blogService.getHighlightBlogs();
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default BlogController;
