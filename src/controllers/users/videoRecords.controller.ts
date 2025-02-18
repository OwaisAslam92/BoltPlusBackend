import { NextFunction, Response } from 'express';

import { UpdateStreamRecordDto } from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser } from '_app/interfaces';
import { authMiddleware, queryIdValidator, validationMiddleware } from '_app/middlewares';

export class VideoRecordsController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/streamRecords', loggerFactory.getNamedLogger('stream-records-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/:id`, queryIdValidator('Video Record'), authMiddleware(), this.getStreamRecord);
    this.router.put(
      `${this.path}/:id`,
      queryIdValidator('Video Record'),
      validationMiddleware(UpdateStreamRecordDto),
      authMiddleware(),
      this.updateStreamRecord,
    );
    this.router.delete(`${this.path}/:id`, queryIdValidator('Video Record'), authMiddleware(), this.deleteVideoRecord);
  }

  private getStreamRecord = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const recordId = request.params?.id as string;
      const userId = request.user?._id?.toString();
      const res = await this._userService.getStreamRecord(userId, recordId);
      this._analyticsService.watchStreamRecord(userId, recordId);

      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private updateStreamRecord = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const recordId = request.params?.id as string;
      const userId = request.user?._id?.toString();
      const data = request.body as UpdateStreamRecordDto;
      const res = await this._userService.updateStreamRecord(userId, recordId, data);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private deleteVideoRecord = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const recordId = request.params?.id as string;
      const userId = request.user?._id?.toString();
      await this._userService.deleteStreamRecord(userId, recordId);
      response.send({ success: true });
    } catch (error) {
      next(error);
    }
  };
}
