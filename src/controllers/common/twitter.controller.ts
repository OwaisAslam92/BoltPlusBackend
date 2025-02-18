import { NextFunction, Request, Response } from 'express';

import { FeedSearchTypeDto } from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { RequestWithUser } from '_app/interfaces';
import { authMiddleware, queryIdValidator, queryMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

class TwitterController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/twitter', loggerFactory.getNamedLogger('twitter-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/:id/tweets`, queryMiddleware(FeedSearchTypeDto), authMiddleware(), this.getTweets);
    this.router.get(`${this.path}/:id/exists`, authMiddleware(), this.checkIdExists);
  }

  private getTweets = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { limit, pageToken } = getPaginator(request);
      const twitterId = request.params.id;
      const tweets = await this._twitterService.getTweetsById(twitterId, limit, pageToken);
      response.send(tweets);
    } catch (error) {
      next(error);
    }
  };

  private checkIdExists = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const twitterId = request.params.id;
      const id = await this._twitterService.getUserIdByName(twitterId);
      response.send(id ? { exists: true } : { exists: false });
    } catch (error) {
      response.send({ exists: false });
    }
  };
}

export default TwitterController;
