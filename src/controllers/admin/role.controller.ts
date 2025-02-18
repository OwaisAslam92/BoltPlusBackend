import { NextFunction, Request, Response } from 'express';

import { AdminRoleDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, queryIdValidator, validationMiddleware } from '_app/middlewares';

import { AdminBaseController } from './adminBase.controller';

export class RoleController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.ROLES);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getRoles);
    this.router.post(`${this.path}/`, validationMiddleware(AdminRoleDto), adminAuthMiddleware(), this.createRole);
    this.router.put(
      `${this.path}/:id`,
      queryIdValidator('Role'),
      validationMiddleware(AdminRoleDto),
      adminAuthMiddleware(),
      this.updateRole,
    );
    this.router.delete(`${this.path}/:id`, queryIdValidator('Role'), adminAuthMiddleware(), this.deleteRole);
  }

  private getRoles = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._roleService.getRoles();
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createRole = async (request: Request, response: Response, next: NextFunction) => {
    const data: AdminRoleDto = request.body;
    try {
      const res = await this._roleService.createRole(data);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private updateRole = async (request: Request, response: Response, next: NextFunction) => {
    const roleId = request.params.id;
    const data: AdminRoleDto = request.body;
    try {
      await this._roleService.updateRole(roleId, data);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private deleteRole = async (request: Request, response: Response, next: NextFunction) => {
    const roleId = request.params.id;
    try {
      await this._roleService.deleteRole(roleId);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
