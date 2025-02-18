import { NextFunction, Request, Response } from 'express';

import { BLOCKCHAIN, PRODUCTS } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { BoltXQuery, Controller } from '_app/interfaces';
import { productsMiddleware, supportedChainsMiddleware } from '_app/middlewares';

class TransactionsController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/boltx', loggerFactory.getNamedLogger('boltx-coins-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}/:blockchain/address/:address/transactions`,
      productsMiddleware([PRODUCTS.BOLT_X]),
      supportedChainsMiddleware([BLOCKCHAIN.ETHEREUM, BLOCKCHAIN.POLYGON, BLOCKCHAIN.ZILLIQA, BLOCKCHAIN.BSC]),
      this.getTransactions,
    );
  }

  private getTransactions = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const blockchain = request.params.blockchain;
      const address = request.params.address;
      const { chainId, contractAddress }: BoltXQuery = request.query;

      switch (blockchain) {
        case BLOCKCHAIN.ETHEREUM: {
          if (contractAddress) {
            const data = await this._covalentService.getEthereumERC20Transactions(address, contractAddress, chainId);
            return response.send(data);
          } else {
            const data = await this._covalentService.getEthereumTransactions(address, chainId);
            return response.send(data);
          }
        }

        case BLOCKCHAIN.POLYGON: {
          if (contractAddress) {
            const data = await this._covalentService.getPolygonERC20Transactions(address, contractAddress, chainId);
            return response.send(data);
          } else {
            const data = await this._covalentService.getPolygonTransactions(address, chainId);
            return response.send(data);
          }
        }

        case BLOCKCHAIN.ZILLIQA: {
          if (contractAddress) {
            const data = await this._zilliqaService.getZilliqaZRC2Transactions(address, contractAddress, chainId);
            return response.send(data);
          } else {
            const data = await this._zilliqaService.getZilliqaTransactions(address, chainId);
            return response.send(data);
          }
        }

        case BLOCKCHAIN.BSC: {
          if (contractAddress) {
            const data = await this._covalentService.getBscBEP20Transactions(address, contractAddress, chainId);

            return response.send(data);
          } else {
            const data = await this._covalentService.getBscTransactions(address, chainId);
            return response.send(data);
          }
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

export default TransactionsController;
