import { NextFunction, Request, Response } from 'express';
import * as fs from 'fs';

import { StreamProfileDto, SuspendAccountDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { RequestWithUser, User } from '_app/interfaces';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { adminUserModel } from '_app/models';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class UserController extends AdminBaseController {
  private adminUser = adminUserModel;

  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.USERS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/me`, adminAuthMiddleware(), this.getUser);
    this.router.get(`${this.path}/download/emails`, adminAuthMiddleware(), this.getCsvFileForEmails);
    this.router.get(`${this.path}/streamers`, adminAuthMiddleware(), this.getStreamers);
    this.router.put(
      `${this.path}/streamers/:id`,
      adminAuthMiddleware(),
      validationMiddleware(StreamProfileDto),
      this.updateStreamer,
    );
    this.router.post(
      `${this.path}/suspend-account`,
      adminAuthMiddleware(),
      validationMiddleware(SuspendAccountDto),
      this.suspendAccount,
    );
    this.router.post(`${this.path}/stop-stream`, adminAuthMiddleware(), this.stopStream);
  }

  private getUser = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const currentUser = request.user;
    const user = await this._userService.getAdminUser(currentUser._id);
    if (user) {
      response.send(user);
    } else {
      next(new NotFoundException('User'));
    }
  };

  private getCsvFileForEmails = async (request: Request, response: Response, next: NextFunction) => {
    const csv = await this._userService.exportUserEmails();
    response.header('Content-Type', 'text/csv');
    response.attachment('email.csv');
    response.send(csv);
  };

  private getStreamers = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._userService.getStreamers(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateStreamer = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const currentUser = request.user as User;
    try {
      const streamerId = request.params.id;
      const streamProfileData: StreamProfileDto = request.body;
      const data = await this._userService.updateStreamer(currentUser, streamerId, streamProfileData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private suspendAccount = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const currentUser = request.user as User;
    try {
      const body: SuspendAccountDto = request.body;
      const data = await this._userService.suspendAccountByAdmin({
        admin: currentUser._id as string,
        ...body,
      } as SuspendAccountDto);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private stopStream = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    // let html = fs.readFileSync(__dirname + "/../src/emailTemplates/suspend-account.html", "utf8").toString();
    // let subject = "Account Suspension Notification";
    // let templateName = "SuspendAccount";
    // await this._awsService.createEmailTemplate(templateName, subject, html);
    // html = fs.readFileSync(__dirname + "/../src/emailTemplates/reactivate-account.html", "utf8").toString();
    // subject = "Account Activation Notification";
    // templateName = "ActivateAccount";
    // await this._awsService.createEmailTemplate(templateName, subject, html);

    const currentUser = request.user as User;
    try {
      const body: { user: string; resetStreamKey: boolean } = request.body;
      const data = await this._userService.resetStreamKey({
        admin: currentUser._id as string,
        ...body,
      });
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default UserController;
