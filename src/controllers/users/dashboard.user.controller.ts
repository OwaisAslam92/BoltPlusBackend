import { NextFunction, Response } from 'express';

import { BinancePayoutDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware, validationMiddleware } from '_app/middlewares';

class DashboardController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/users/dashboard', loggerFactory.getNamedLogger('user-dashboard-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/:id/earnings`, authMiddleware(), this.getEarnings);
    this.router.get(`${this.path}/:id/gifts`, authMiddleware(), this.getTotalGifts);
    this.router.get(`${this.path}/:id/transactions`, authMiddleware(), this.getTransactions);
    this.router.get(`${this.path}/:id/transactions/statistics`, authMiddleware(), this.getStatisticalTransactions);
    this.router.get(`${this.path}/:id/balance`, authMiddleware(), this.getAvailableBalance);
    this.router.post(
      `${this.path}/:id/payout/binance`,
      validationMiddleware(BinancePayoutDto),
      authMiddleware(),
      this.requestPayout,
    );
    this.router.get(`${this.path}/:id/analytics`, authMiddleware(), this.getAnalytics);
  }

  private getEarnings = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const currentUser = request.user as User;
      const user = await this._userService.getUserById(id, currentUser._id);
      if (user) {
        const totalEarnings = await this._binanceService.getEarnings(user.streamProfile._id);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getTotalGifts = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const currentUser = request.user as User;
      const user = await this._userService.getUserById(id, currentUser._id);
      if (user) {
        const totalGifts = await this._binanceService.getTotalGifts(user.streamProfile._id);
        response.send(totalGifts);
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getTransactions = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const currentUser = request.user as User;
      const user = await this._userService.getUserById(id, currentUser._id);
      if (user) {
        const totalEarnings = await this._binanceService.getTransactions(user.streamProfile._id);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getStatisticalTransactions = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const currentUser = request.user as User;
      const user = await this._userService.getUserById(id, currentUser._id);
      if (user) {
        const totalEarnings = await this._binanceService.getStatisticalTransactions(user.streamProfile._id);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getAnalytics = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const currentUser = request.user as User;
      const user = await this._userService.getUserById(id, currentUser._id);
      if (user) {
        const totalEarnings = await this._userService.getAnalytics(user);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('Channel'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getAvailableBalance = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const currentUser = request.user as User;
      const user = await this._userService.getUserById(id, currentUser._id);
      if (user) {
        const data = await this._binanceService.getAvailableBalance('stream_profile', user.streamProfile._id);
        response.send(data);
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      next(error);
    }
  };

  private requestPayout = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const currentUser = request.user as User;
      const user = await this._userService.getUserById(id, currentUser._id);
      if (user) {
        const binancePayoutData: BinancePayoutDto = request.body;
        const data = await this._binanceService.createPayoutRequest(
          user.streamProfile._id,
          'stream_profile',
          binancePayoutData,
        );
        response.send(data);
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      next(error);
    }
  };
}

export default DashboardController;
