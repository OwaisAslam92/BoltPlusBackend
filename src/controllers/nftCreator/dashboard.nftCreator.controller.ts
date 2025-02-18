import { NextFunction, Request, Response } from 'express';
import { isObjectIdOrHexString } from 'mongoose';

import { BinancePayoutDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, User } from '_app/interfaces';
import { authMiddleware, validationMiddleware } from '_app/middlewares';

class DashboardController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/nftcreators/dashboard', loggerFactory.getNamedLogger('nftcreator-dashboard-controller'));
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
      const nftProfile = await (isObjectIdOrHexString(id)
        ? this._nftProfileService.getNftCreator(id)
        : this._nftProfileService.getNftProfileByNftId(id));
      if (nftProfile) {
        const totalEarnings = await this._binanceService.getEarnings(nftProfile._id);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('NFT Profile'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getTotalGifts = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const nftProfile = await (isObjectIdOrHexString(id)
        ? this._nftProfileService.getNftCreator(id)
        : this._nftProfileService.getNftProfileByNftId(id));
      if (nftProfile) {
        const totalEarnings = await this._binanceService.getTotalGifts(nftProfile._id);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('NFT Profile'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getTransactions = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const nftProfile = await (isObjectIdOrHexString(id)
        ? this._nftProfileService.getNftCreator(id)
        : this._nftProfileService.getNftProfileByNftId(id));
      if (nftProfile) {
        const totalEarnings = await this._binanceService.getTransactions(nftProfile._id);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('NFT Profile'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getStatisticalTransactions = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const nftProfile = await (isObjectIdOrHexString(id)
        ? this._nftProfileService.getNftCreator(id)
        : this._nftProfileService.getNftProfileByNftId(id));
      if (nftProfile) {
        const totalEarnings = await this._binanceService.getStatisticalTransactions(nftProfile._id);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('NFT Profile'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getAnalytics = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const nftProfile = await (isObjectIdOrHexString(id)
        ? this._nftProfileService.getNftCreator(id)
        : this._nftProfileService.getNftProfileByNftId(id));
      if (nftProfile) {
        const totalEarnings = await this._nftProfileService.getAnalytics(nftProfile);
        response.send(totalEarnings);
      } else {
        next(new NotFoundException('NFT Profile'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getAvailableBalance = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const nftProfile = await (isObjectIdOrHexString(id)
        ? this._nftProfileService.getNftCreator(id)
        : this._nftProfileService.getNftProfileByNftId(id));
      if (nftProfile) {
        const data = await this._binanceService.getAvailableBalance('nft_profile', nftProfile._id);
        response.send(data);
      } else {
        next(new NotFoundException('NFT Profile'));
      }
    } catch (error) {
      next(error);
    }
  };

  private requestPayout = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const id = request.params.id;
      const nftProfile = await (isObjectIdOrHexString(id)
        ? this._nftProfileService.getNftCreator(id)
        : this._nftProfileService.getNftProfileByNftId(id));
      if (nftProfile) {
        const binancePayoutData: BinancePayoutDto = request.body;
        const data = await this._binanceService.createPayoutRequest(nftProfile._id, 'nft_profile', binancePayoutData);
        response.send(data);
      } else {
        next(new NotFoundException('NFT Profile'));
      }
    } catch (error) {
      next(error);
    }
  };
}

export default DashboardController;
