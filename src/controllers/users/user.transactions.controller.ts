import { NextFunction, Response } from 'express';

import { BaseTimeRangeDto, TransactionDto } from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware, validationQueryMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

export class UserTransactionsController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/users/transactions', loggerFactory.getNamedLogger('user-transactions-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}/totalEarning`,
      validationQueryMiddleware(BaseTimeRangeDto),
      authMiddleware(),
      this.getTotalEarning,
    );
    this.router.get(
      `${this.path}/earnings`,
      validationQueryMiddleware(TransactionDto),
      authMiddleware(),
      this.getUserEarnings,
    );
    this.router.get(
      `${this.path}/totalWithdraw`,
      validationQueryMiddleware(BaseTimeRangeDto),
      authMiddleware(),
      this.getTotalWithdraw,
    );
    this.router.get(
      `${this.path}/withdraws`,
      validationQueryMiddleware(TransactionDto),
      authMiddleware(),
      this.getUserWithdraws,
    );
    this.router.get(`${this.path}/totalBalance`, authMiddleware(), this.getTotalBalance);
  }

  private getTotalEarning = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const filter = (request.query as any) as BaseTimeRangeDto;
      const user = request.user as User;
      const result = await this._userService.getTotalEarningByUser(user.id, filter);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getUserEarnings = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const filter = (request.query as any) as TransactionDto;
      const { page, limit } = getPaginator(request);
      const user = request.user as User;
      const result = await this._userService.getEarningsByUser(user.id, filter, limit, page);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getTotalWithdraw = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const filter = (request.query as any) as BaseTimeRangeDto;
      const user = request.user as User;
      const result = await this._userService.getTotalWithdrawByUser(user.id, filter);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getUserWithdraws = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const filter = (request.query as any) as TransactionDto;
      const { page, limit } = getPaginator(request);
      const user = request.user as User;
      const result = await this._userService.getWithdrawsByUser(user.id, filter, limit, page);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getTotalBalance = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      const result = await this._userService.getTotalBalanceByUser(user.id);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };
}
