import { NextFunction, Request, Response } from 'express';

import { BLOCKCHAIN, PRODUCTS } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { BoltXQuery, Controller } from '_app/interfaces';
import { productsMiddleware, supportedChainsMiddleware } from '_app/middlewares';

class BalancesController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/boltx', loggerFactory.getNamedLogger('boltx-balances-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}/:blockchain/address/:address/balances`,
      productsMiddleware([PRODUCTS.BOLT_X]),
      supportedChainsMiddleware([BLOCKCHAIN.ETHEREUM, BLOCKCHAIN.BSC, BLOCKCHAIN.POLYGON, BLOCKCHAIN.ZILLIQA]),
      this.getBalances,
    );
  }

  private getBalances = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const blockchain = request.params.blockchain;
      const address = request.params.address;
      const { chainId }: BoltXQuery = request.query;

      switch (blockchain) {
        case BLOCKCHAIN.ETHEREUM: {
          const data = await this._covalentService.getEthereumBalance(address, chainId);
          const newBalance = await this._coingeckoService.appendCoingeckoData(data);

          return response.send(newBalance);
        }

        case BLOCKCHAIN.POLYGON: {
          const data = await this._covalentService.getPolygonBalance(address, chainId);

          const newBalance = await this._coingeckoService.appendCoingeckoData(data);
          return response.send(newBalance);
        }

        case BLOCKCHAIN.BSC: {
          const data = await this._covalentService.getBscBalance(address, chainId);
          const newBalance = await this._coingeckoService.appendCoingeckoData(data);

          return response.send(newBalance);
        }

        case BLOCKCHAIN.ZILLIQA: {
          const data = await this._zilliqaService.getZilliqaBalances(address);
          const newBalance = await this._coingeckoService.appendCoingeckoData(data);

          return response.send(newBalance);
        }

        default: {
          return next(new HttpException(400, 'Blockchain not supported.'));
        }
      }
    } catch (error) {
      next(error);
    }
  };
}

export default BalancesController;
