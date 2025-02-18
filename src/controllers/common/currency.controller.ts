import { NextFunction, Request, Response } from 'express';

import { REDIS_KEYS } from '_app/config';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';

class CurrencyController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/currency', loggerFactory.getNamedLogger('currency-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, this.getCurrency);
  }

  private getCurrency = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const cached = await this._redisService.getValue(REDIS_KEYS.CURRENCY);
      if (cached) {
        response.send(cached);
        return;
      }

      const data = await this._currencyService.getFreeCurrencies();
      this._redisService.setValue(REDIS_KEYS.CURRENCY, data, 60 * 60 * 3);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default CurrencyController;
