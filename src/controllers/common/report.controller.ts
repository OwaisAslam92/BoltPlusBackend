import { NextFunction, Request, Response } from 'express';

import { ReportDto } from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser } from '_app/interfaces';
import { adminAuthMiddleware, authMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

class ReportController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/report', loggerFactory.getNamedLogger('report-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getReports);
    this.router.post(`${this.path}/`, validationMiddleware(ReportDto), authMiddleware(), this.reportEntity);
  }

  private getReports = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit } = getPaginator(request);
      const data = await this._reportService.getReports(limit, page, skip);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private reportEntity = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user;
      const data = request.body as ReportDto;
      const report = await this._reportService.reportEntity(currentUser?._id, data);
      this._slackService.sendFlagReport(report.id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}

export default ReportController;
