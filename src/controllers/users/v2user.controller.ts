import { NextFunction, Response } from 'express';

import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware, queryIdValidator } from '_app/middlewares';
import { getPaginator } from '_app/utils';

class V2UserController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/v2/users', loggerFactory.getNamedLogger('v2-user-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/liveStreamers`, authMiddleware(), this.getLiveStreamers);
    this.router.get(`${this.path}/:id/feeds`, queryIdValidator('User'), authMiddleware(), this.getUserStreamFeeds);
    this.router.get(`${this.path}/:id/records`, queryIdValidator('User'), authMiddleware(), this.getUserStreamRecords);
  }

  private getLiveStreamers = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { page, limit } = getPaginator(request);
      const result = await this._userService.getLiveStreamers(page, limit, currentUser);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getUserStreamFeeds = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const userId = request.params.id;
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy } = request.query;
      const result = await this._feedService.getStreamFeedsByUserV2(
        request.user as User,
        userId,
        limit,
        page,
        skip,
        query,
        orderBy as string,
      );
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getUserStreamRecords = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const userId = request.params.id;
      const { page, skip, limit } = getPaginator(request);
      const result = await this._userService.getUserStreamRecords(userId, limit, page, skip);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };
}

export default V2UserController;
