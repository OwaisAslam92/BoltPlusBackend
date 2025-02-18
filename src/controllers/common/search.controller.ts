import { NextFunction, Request, Response } from 'express';

import { SearchQueryDto } from '_app/dtos';
import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { queryMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

class SearchController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/search', loggerFactory.getNamedLogger('search-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, queryMiddleware(SearchQueryDto), this.getSearch);
  }

  private getSearch = async (request: Request, response: Response, next: NextFunction) => {
    const query = (request.query as unknown) as SearchQueryDto;
    const { page, skip, limit } = getPaginator(request);

    const { parentalControl }  = request.query; // Extract parentalControl query parameter
      const parentalFilter =
      parentalControl === 'true' ? true : false;

    try {
      const result: any = await this._searchService.getSearch(limit, page, skip, query, parentalFilter);

      if (!result) {
        throw new HttpException(404, 'No search results.');
      }

      response.send(result);
    } catch (error) {
      next(error);
    }
  };
}

export default SearchController;
