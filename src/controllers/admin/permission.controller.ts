import { NextFunction, Request, Response } from 'express';

import { PermissionDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, queryIdValidator, validationMiddleware } from '_app/middlewares';

import { AdminBaseController } from './adminBase.controller';

export class PermissionController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.PERMISSIONS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getPermissions);
    this.router.post(
      `${this.path}/`,
      validationMiddleware(PermissionDto),
      adminAuthMiddleware(),
      this.createPermission,
    );
    this.router.put(
      `${this.path}/:id`,
      queryIdValidator('Permission'),
      validationMiddleware(PermissionDto),
      adminAuthMiddleware(),
      this.updatePermission,
    );
  }

  private getPermissions = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._permissionService.getPermissions();
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createPermission = async (request: Request, response: Response, next: NextFunction) => {
    const data: PermissionDto = request.body;
    try {
      const res = await this._permissionService.createPermission(data);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private updatePermission = async (request: Request, response: Response, next: NextFunction) => {
    const permissionId = request.params.id;
    const data: PermissionDto = request.body;
    try {
      const res = await this._permissionService.updatePermission(permissionId, data);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };
}
