import { NextFunction, Request, Response } from 'express';

import { KucoinTransactionDto, KucoinVolumeDto, SearchQueryDto } from '_app/dtos';
import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { adminAuthMiddleware, apiTokenMiddleware, queryMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

export class KucoinController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/kucoin', loggerFactory.getNamedLogger('kucoin-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/transactions`, adminAuthMiddleware(), this.getTransactions);
    this.router.post(
      `${this.path}/transactions`,
      validationMiddleware(KucoinTransactionDto),
      apiTokenMiddleware(),
      this.saveTransaction,
    );
    this.router.get(`${this.path}/volumes`, adminAuthMiddleware(), this.getVolumes);
    this.router.post(
      `${this.path}/volumes`,
      validationMiddleware(KucoinVolumeDto),
      apiTokenMiddleware(),
      this.saveVolume,
    );
  }

  private getTransactions = async (request: Request, response: Response, next: NextFunction) => {
    const query = (request.query as unknown) as SearchQueryDto;
    const { page, limit } = getPaginator(request);
    try {
      const result: any = await this._kucoinService.getTransactions(page, limit, query);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private saveTransaction = async (request: Request, response: Response, next: NextFunction) => {
    const data = request.body;
    try {
      const result: any = await this._kucoinService.saveTransaction(data);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getVolumes = async (request: Request, response: Response, next: NextFunction) => {
    const query = (request.query as unknown) as SearchQueryDto;
    const { page, limit } = getPaginator(request);
    try {
      const result: any = await this._kucoinService.getVolumes(page, limit, query);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private saveVolume = async (request: Request, response: Response, next: NextFunction) => {
    const data = request.body;
    try {
      const result: any = await this._kucoinService.saveVolume(data);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };
}
