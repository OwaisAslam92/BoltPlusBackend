import { NextFunction, Request, Response } from 'express';

import { ShareNewsLinkDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { authMiddleware, validationMiddleware } from '_app/middlewares';
import { FirebaseService, NewsService } from '_app/services';

class NewsController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/news', loggerFactory.getNamedLogger('news-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, this.getNews);
    this.router.post(
      `${this.path}/sharelink`,
      authMiddleware(),
      validationMiddleware(ShareNewsLinkDto),
      this.getShareLink,
    );
  }

  private getNews = async (request: Request, response: Response, next: NextFunction) => {
    const { skip = 0, limit = 20 } = request.query;
    const data = await this._newsService.getNews(Number(skip), Number(limit));
    response.send({
      data,
      limit: Number(limit),
      skip: Number(skip),
    });
  };

  private getShareLink = async (request: Request, response: Response, next: NextFunction) => {
    const { link }: ShareNewsLinkDto = request.body;
    const shareLink = await this._firebaseService.getNewsShareLink(link);
    if (link) {
      response.send({ link: shareLink });
    } else {
      next(new NotFoundException('Link'));
    }
  };
}

export default NewsController;
