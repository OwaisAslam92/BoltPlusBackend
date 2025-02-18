import { NextFunction, Request, Response } from 'express';

import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

class UserNotificationController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/notifications', loggerFactory.getNamedLogger('notification-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/unreadCount`, authMiddleware(), this.getNotificationUnreadCount);
    this.router.get(`${this.path}/`, authMiddleware(), this.getNotifications);
    this.router.put(`${this.path}/markAsRead/:id`, authMiddleware(), this.markAsReadNotification);
    this.router.put(`${this.path}/markAsUnRead/:id`, authMiddleware(), this.markAsUnReadNotification);
    this.router.post(`${this.path}/markAsReadAll`, authMiddleware(), this.markAsReadAllNotification);
  }

  private getNotifications = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { page, skip, limit } = getPaginator(request);
      const read = request.query?.read === '0' || request.query?.read === '1' ? !!Number(request.query?.read) : 'all';
      const data = await this._notificationService.getUserNotifications(currentUser.id, read, page, skip, limit);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getNotificationUnreadCount = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const totalCount = await this._notificationService.getNotificationUnreadCount(currentUser.id);
      response.send({ totalCount });
    } catch (error) {
      next(error);
    }
  };

  private markAsReadNotification = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const notificationId = request.params.id;
      await this._notificationService.markAsReadNotification(currentUser.id, notificationId, true);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private markAsUnReadNotification = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const notificationId = request.params.id;
      await this._notificationService.markAsReadNotification(currentUser.id, notificationId, false);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private markAsReadAllNotification = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      await this._notificationService.markAsReadAllNotification(currentUser.id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}

export default UserNotificationController;
