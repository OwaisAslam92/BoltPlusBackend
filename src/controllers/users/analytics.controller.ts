import { NextFunction, Response } from 'express';
import { AnyObject } from 'mongoose';

import { BaseListDto, BaseTimeRangeDto, MetricsDto } from '_app/dtos';
import { FEED_ANALYTICS_TYPE } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser } from '_app/interfaces';
import { authMiddleware, queryIdValidator, validationQueryMiddleware } from '_app/middlewares';
import { getDateRangeFilterFromQuery, getPaginator } from '_app/utils';

class AnalyticsController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/users/analytics', loggerFactory.getNamedLogger('user-analytics-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}/overview`,
      validationQueryMiddleware(MetricsDto),
      authMiddleware(),
      this.getUserAnalyticsOverview,
    );
    this.router.get(
      `${this.path}/topFeeds`,
      validationQueryMiddleware(MetricsDto),
      authMiddleware(),
      this.getUserAnalyticsTopFeeds,
    );
    this.router.get(
      `${this.path}/followers`,
      validationQueryMiddleware(MetricsDto),
      authMiddleware(),
      this.getUserAnalyticsFollowers,
    );
    this.router.get(
      `${this.path}/followers/chart`,
      validationQueryMiddleware(MetricsDto),
      authMiddleware(),
      this.getUserAnalyticsFollowersChart,
    );
    this.router.get(
      `${this.path}/streamFeeds`,
      validationQueryMiddleware(BaseListDto),
      authMiddleware(),
      this.getUserAnalyticsStreamFeeds,
    );
    this.router.get(
      `${this.path}/streamFeeds/metric`,
      validationQueryMiddleware(MetricsDto),
      authMiddleware(),
      this.getUserAnalyticsStreamFeedsMetric,
    );
    this.router.get(
      `${this.path}/streamFeeds/chart`,
      validationQueryMiddleware(MetricsDto),
      authMiddleware(),
      this.getUserAnalyticsStreamFeedsChart,
    );
    this.router.get(
      `${this.path}/liveStreams`,
      validationQueryMiddleware(MetricsDto),
      authMiddleware(),
      this.getUserAnalyticsLiveStream,
    );
    this.router.post(
      `${this.path}/watchRewind/:id`,
      queryIdValidator('Rewind'),
      authMiddleware(),
      this.watchStreamRecord,
    );
  }

  private getUserAnalyticsOverview = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const query = (request.query as any) as MetricsDto;
      const data = await this._analyticsService.getUserAnalyticsOverview(request.user?._id, query);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getUserAnalyticsTopFeeds = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const query = (request.query as any) as MetricsDto;
      const dateFilter: AnyObject = getDateRangeFilterFromQuery(query);
      const [feeds, topStream, topFollower, topFan] = await Promise.all([
        this._feedService.getUserTopFeeds(request.user?._id, request.user?._id, dateFilter),
        this._userService.getUserTopStream(request.user?._id, dateFilter),
        this._userService.getUserTopFollower(request.user?._id, dateFilter),
        this._analyticsService.getTopImpressionUser(request.user?._id, dateFilter),
      ]);
      response.send({ ...feeds, topStream, topFollower, topFan });
    } catch (error) {
      next(error);
    }
  };

  private getUserAnalyticsFollowers = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const data = await this._analyticsService.getUserAnalyticsFollowers(
        request.user?._id,
        (request.query as any) as MetricsDto,
      );
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getUserAnalyticsFollowersChart = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const data = await this._analyticsService.getUserAnalyticsFollowersChart(
        request.user?._id,
        (request.query as any) as MetricsDto,
      );
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getUserAnalyticsStreamFeeds = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { page, limit } = getPaginator(request);
      const userId = request.user?._id;
      const data = await this._analyticsService.getUserAnalyticsStreamFeeds(
        page,
        limit,
        userId,
        (request.query as any) as BaseListDto,
      );
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getUserAnalyticsStreamFeedsMetric = async (
    request: RequestWithUser,
    response: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this._analyticsService.getUserAnalyticsStreamFeedsMetric(
        request.user?._id,
        (request.query as any) as BaseTimeRangeDto,
      );
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getUserAnalyticsStreamFeedsChart = async (
    request: RequestWithUser,
    response: Response,
    next: NextFunction,
  ) => {
    try {
      if (!request.query) {
        response.send([]);
      }

      const { type } = (request.query as any) as MetricsDto;
      let data: any;
      switch (type) {
        case FEED_ANALYTICS_TYPE.REACTIONS:
          const res1 = await this._analyticsService.getUserAnalyticsStreamFeedReactionsChart(
            request.user?._id,
            (request.query as any) as MetricsDto,
          );
          data = { reactions: res1 };
          break;
        case FEED_ANALYTICS_TYPE.IMPRESSIONS:
          const res2 = await this._analyticsService.getUserAnalyticsStreamFeedImpressionsChart(
            request.user?._id,
            (request.query as any) as MetricsDto,
          );
          data = { impressions: res2 };
          break;
        case FEED_ANALYTICS_TYPE.COMMENTS:
          const res3 = await this._analyticsService.getUserAnalyticsStreamFeedCommentsChart(
            request.user?._id,
            (request.query as any) as MetricsDto,
          );
          data = { comments: res3 };
          break;
        case FEED_ANALYTICS_TYPE.REBOLTS:
          const res4 = await this._analyticsService.getUserAnalyticsStreamFeedReboltsChart(
            request.user?._id,
            (request.query as any) as MetricsDto,
          );
          data = { rebolts: res4 };
          break;
        default:
          const [reactions, impressions, comments, rebolts] = await Promise.all([
            this._analyticsService.getUserAnalyticsStreamFeedReactionsChart(
              request.user?._id,
              (request.query as any) as MetricsDto,
            ),
            this._analyticsService.getUserAnalyticsStreamFeedImpressionsChart(
              request.user?._id,
              (request.query as any) as MetricsDto,
            ),
            this._analyticsService.getUserAnalyticsStreamFeedCommentsChart(
              request.user?._id,
              (request.query as any) as MetricsDto,
            ),
            this._analyticsService.getUserAnalyticsStreamFeedReboltsChart(
              request.user?._id,
              (request.query as any) as MetricsDto,
            ),
          ]);
          data = { reactions, impressions, comments, rebolts };
          break;
      }
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getUserAnalyticsLiveStream = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const data = await this._analyticsService.getUserAnalyticsLiveStream(
        request.user?._id,
        (request.query as any) as MetricsDto,
      );
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private watchStreamRecord = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const recordId = request.params.id as string;
      await this._analyticsService.watchStreamRecord(request.user?._id?.toString(), recordId);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}

export default AnalyticsController;
