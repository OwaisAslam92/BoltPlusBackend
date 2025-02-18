import { NextFunction, Request, Response } from 'express';

import { MetricsDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, queryMiddleware } from '_app/middlewares';

import { AdminBaseController } from './adminBase.controller';

class DashboardController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.DASHBOARD);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/metrics`, queryMiddleware(MetricsDto), adminAuthMiddleware(), this.getAnalyticsData);
    this.router.get(`${this.path}/test`, this.getTest);
  }

  private getAnalyticsData = async (request: Request<{}, MetricsDto>, response: Response, next: NextFunction) => {
    const { startDate, endDate } = (request.query as unknown) as MetricsDto;
    const data = await this._analyticsService.getAnalytics(startDate, endDate);
    if (data) {
      response.send(data);
    } else {
      next(new NotFoundException('data'));
    }
  };

  private getTest = async (request: Request, response: Response, next: NextFunction) => {
    try {
      response.send({ success: true });
    } catch (error) {
      next(error);
    }
  };
}

export default DashboardController;
