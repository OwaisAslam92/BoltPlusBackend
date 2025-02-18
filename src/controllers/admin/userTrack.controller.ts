import { NextFunction, Request, Response } from 'express';

import { UserTrackObjectDto } from '_app/dtos/';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class UserTrackController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.USER_TRACKS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getUserTrackObjects);
    this.router.post(
      `${this.path}/`,
      adminAuthMiddleware(),
      validationMiddleware(UserTrackObjectDto),
      this.createUserTrackObject,
    );
    this.router.put(
      `${this.path}/:id`,
      adminAuthMiddleware(),
      validationMiddleware(UserTrackObjectDto),
      this.updateUserTrackObject,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteUserTrackObject);
  }

  private getUserTrackObjects = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._userTrackService.getUserTrackObjects(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createUserTrackObject = async (request: Request, response: Response, next: NextFunction) => {
    const userTrackData: UserTrackObjectDto = request.body;
    try {
      const data = await this._userTrackService.createUserTrackObject(userTrackData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateUserTrackObject = async (request: Request, response: Response, next: NextFunction) => {
    const userTrackObjectId = request.params.id;
    const userTrackObjectData: UserTrackObjectDto = request.body;
    try {
      const data = await this._userTrackService.updateUserTrackObject(userTrackObjectId, userTrackObjectData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteUserTrackObject = async (request: Request, response: Response, next: NextFunction) => {
    const userTrackObjectId = request.params.id;
    try {
      const data = await this._userTrackService.deleteUserTrackObject(userTrackObjectId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default UserTrackController;
