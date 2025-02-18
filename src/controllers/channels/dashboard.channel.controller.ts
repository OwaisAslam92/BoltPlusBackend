import { NextFunction, Request, Response } from 'express';

import { BinancePayoutDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { authMiddleware, validationMiddleware } from '_app/middlewares';

class DashboardController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/channels/dashboard', loggerFactory.getNamedLogger('channel-dashboard-controller'));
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

  private getEarnings = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const channelId = request.params.id;
      const channel = await this._channelService.getChannel(channelId, null);
      if (channel) {
        const totalEarnings = await this._binanceService.getEarnings(channel._id);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('Channel'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getTotalGifts = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const channelId = request.params.id;
      const channel = await this._channelService.getChannel(channelId, null);
      if (channel) {
        const totalGifts = await this._binanceService.getTotalGifts(channel._id);
        response.send(totalGifts);
      } else {
        next(new NotFoundException('Channel'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getTransactions = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const channelId = request.params.id;
      const channel = await this._channelService.getChannel(channelId, null);
      if (channel) {
        const totalEarnings = await this._binanceService.getTransactions(channel._id);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('Channel'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getStatisticalTransactions = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const channelId = request.params.id;
      const channel = await this._channelService.getChannel(channelId, null);
      if (channel) {
        const totalEarnings = await this._binanceService.getStatisticalTransactions(channel._id);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('Channel'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getAnalytics = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const channelId = request.params.id;
      const channel = await this._channelService.getChannel(channelId, null);
      if (channel) {
        const totalEarnings = await this._channelService.getAnalytics(channel);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('Channel'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getAvailableBalance = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const channelId = request.params.id;
      const channel = await this._channelService.getChannel(channelId, null);
      if (channel) {
        const data = await this._binanceService.getAvailableBalance('channel', channel._id);
        response.send(data);
      } else {
        next(new NotFoundException('Channel'));
      }
    } catch (error) {
      next(error);
    }
  };

  private requestPayout = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const channelId = request.params.id;
      const channel = await this._channelService.getChannel(channelId, null);
      if (channel) {
        const binancePayoutData: BinancePayoutDto = request.body;
        const data = await this._binanceService.createPayoutRequest(channel._id, 'channel', binancePayoutData);
        response.send(data);
      } else {
        next(new NotFoundException('Channel'));
      }
    } catch (error) {
      next(error);
    }
  };
}

export default DashboardController;
