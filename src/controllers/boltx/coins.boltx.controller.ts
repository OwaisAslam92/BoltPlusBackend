import { NextFunction, Request, Response } from 'express';

import { PRODUCTS } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { productsMiddleware } from '_app/middlewares';

class CoinsController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/boltx/coins', loggerFactory.getNamedLogger('boltx-coins-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/topgainers`, productsMiddleware([PRODUCTS.BOLT_X]), this.getTopGainer);
    this.router.get(`${this.path}/toplosers`, productsMiddleware([PRODUCTS.BOLT_X]), this.getTopLosers);
    this.router.get(`${this.path}/topvolume`, productsMiddleware([PRODUCTS.BOLT_X]), this.getTopVolume);
  }

  private getTopGainer = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._coingeckoService.getTopGainer();
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getTopLosers = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._coingeckoService.getTopLosers();
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getTopVolume = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._coingeckoService.getTopVolume();
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default CoinsController;
