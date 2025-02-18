import { NextFunction, Request, Response } from 'express';

import { AcceptAdminInviteDto, CreateAdminUserDto, TokenBodyDto, TokenDto, UpdateAdminUserDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { AdminUser, RequestWithUser } from '_app/interfaces';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class AdminUserController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.ADMIN_USERS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getAdminUsers);
    this.router.post(
      `${this.path}/`,
      adminAuthMiddleware(),
      validationMiddleware(CreateAdminUserDto),
      this.createAdminUser,
    );
    this.router.put(
      `${this.path}/:id`,
      adminAuthMiddleware(),
      validationMiddleware(UpdateAdminUserDto),
      this.updateAdminUser,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteAdminUser);
    this.router.post(`${this.path}/validateInviteToken`, validationMiddleware(TokenBodyDto), this.validateInviteToken);
    this.router.post(`${this.path}/acceptInvite`, validationMiddleware(AcceptAdminInviteDto), this.acceptInvite);
  }

  private getAdminUsers = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._userService.getAdminUsers(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createAdminUser = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const user = request.user as AdminUser;
    const adminUserData: CreateAdminUserDto = request.body;
    try {
      const data = await this._userService.createAdminUser({ ...adminUserData, invitedBy: user._id });
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateAdminUser = async (request: Request, response: Response, next: NextFunction) => {
    const adminUserId = request.params.id;
    const adminUserData: UpdateAdminUserDto = request.body;
    try {
      const data = await this._userService.updateAdminUser(adminUserId, adminUserData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteAdminUser = async (request: Request, response: Response, next: NextFunction) => {
    const adminUserId = request.params.id;
    try {
      const data = await this._userService.deleteAdminUser(adminUserId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private validateInviteToken = async (request: Request, response: Response, next: NextFunction) => {
    const { token } = request.body as TokenBodyDto;
    try {
      const data = await this._userService.validateAdminInviteToken(token);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private acceptInvite = async (request: Request, response: Response, next: NextFunction) => {
    const data = request.body as AcceptAdminInviteDto;
    try {
      const user = await this._userService.acceptAdminInvite(data);
      const tokenData = this._authenticationService.createToken({ user, isAdmin: true });
      response.send({ user, token: tokenData.token });
    } catch (error) {
      next(error);
    }
  };
}

export default AdminUserController;
