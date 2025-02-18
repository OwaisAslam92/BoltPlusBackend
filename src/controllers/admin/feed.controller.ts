import { NextFunction, Request, Response } from 'express';

import { FeedSearchDto, MessageSearchDto, MetricsDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, queryMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class FeedController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.FEED);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/stream`, queryMiddleware(MetricsDto), adminAuthMiddleware(), this.getStreamFeeds);
    this.router.get(
      `${this.path}/stream/topCreators`,
      queryMiddleware(MetricsDto),
      adminAuthMiddleware(),
      this.getTopPoster,
    );
    this.router.get(
      `${this.path}/stream/getbolted`,
      queryMiddleware(MetricsDto),
      adminAuthMiddleware(),
      this.getBoltedTopPoster,
    );
    this.router.get(`${this.path}/chart`, queryMiddleware(MetricsDto), adminAuthMiddleware(), this.getChartData);
    this.router.get(`${this.path}/stream/csv`, queryMiddleware(MetricsDto), adminAuthMiddleware(), this.getFeedsCSV);
    this.router.get(
      `${this.path}/stream/getbolted-csv`,
      queryMiddleware(MetricsDto),
      adminAuthMiddleware(),
      this.getBoltedCSV,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteFeed);
    this.router.post(`${this.path}/search`, queryMiddleware(FeedSearchDto), adminAuthMiddleware(), this.searchFeeds);
    this.router.post(
      `${this.path}/messages/search`,
      queryMiddleware(MessageSearchDto),
      adminAuthMiddleware(),
      this.searchMessages,
    );
    this.router.delete(`${this.path}/messages/all/:id`, adminAuthMiddleware(), this.deleteAllMessage);
    this.router.delete(`${this.path}/messages/:id`, adminAuthMiddleware(), this.deleteMessage);
  }

  private getStreamFeeds = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, limit } = getPaginator(request);
      const result = await this._analyticsService.getStreamFeeds(limit, page, request.query as any);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getTopPoster = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, limit } = getPaginator(request);
      const result = await this._analyticsService.getTopPoster(limit, page, request.query as any);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getBoltedTopPoster = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, limit } = getPaginator(request);
      const result = await this._analyticsService.getBoltedFeeds(limit, page, request.query as any);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getChartData = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const result = await this._analyticsService.getStreamFeedChart((request.query as any) as MetricsDto);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getFeedsCSV = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { query } = request;
      const csv = await this._analyticsService.exportFeedCSV(query);
      response.header('Content-Type', 'text/csv');
      response.attachment('file.csv');
      response.send(csv);
    } catch (error) {
      next(error);
    }
  };

  private getBoltedCSV = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { query } = request;
      const csv = await this._analyticsService.exportGetBoltedCSV(query);
      response.header('Content-Type', 'text/csv');
      response.attachment('file.csv');
      response.send(csv);
    } catch (error) {
      next(error);
    }
  };

  private deleteFeed = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const feedId = request.params.id;
      await this._feedService.deleteStreamFeedByAdmin(feedId);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private searchFeeds = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const feedSearchData: FeedSearchDto = request.body;
      const result = await this._feedService.searchFeeds(feedSearchData);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private searchMessages = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const messageSearchData: MessageSearchDto = request.body;
      const result = await this._messageService.searchMessages(messageSearchData);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private deleteAllMessage = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const username = request.params.id;
      await this._messageService.deleteAllMessage(username);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private deleteMessage = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const messageId = request.params.id;
      await this._messageService.deleteMessage(messageId);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}

export default FeedController;
