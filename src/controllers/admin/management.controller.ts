import { NextFunction, Request, Response } from 'express';

import { AntmediaInstanceDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware } from '_app/middlewares';

import { AdminBaseController } from './adminBase.controller';

export class ManagementController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.MANAGEMENT);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/get-antmedias`, adminAuthMiddleware(), this.getAntmediaInstances);
    this.router.post(`${this.path}/restart-antmedia`, adminAuthMiddleware(), this.restartAntmediaInstance);
  }

  private getAntmediaInstances = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const instances = await this._awsService.getAntmediaInstances();
      response.send({ total: instances.length, data: instances });
    } catch (error) {
      next(error);
    }
  };

  private restartAntmediaInstance = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const instance: AntmediaInstanceDto = request.body;
      await this._awsService.restartAntmediaInstance(instance);
      response.send({ success: true });
    } catch (error) {
      next(error);
    }
  };
}
