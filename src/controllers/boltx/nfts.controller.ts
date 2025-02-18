import { NextFunction, Request, Response } from 'express';

import { BLOCKCHAIN, PRODUCTS } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { BoltXQuery, Controller } from '_app/interfaces';
import { productsMiddleware, supportedChainsMiddleware } from '_app/middlewares';

class NftsController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/boltx', loggerFactory.getNamedLogger('boltx-nfts-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}/:blockchain/address/:address/nfts`,
      productsMiddleware([PRODUCTS.BOLT_X]),
      supportedChainsMiddleware([BLOCKCHAIN.ETHEREUM, BLOCKCHAIN.POLYGON, BLOCKCHAIN.ZILLIQA]),
      this.getNFTs,
    );
  }

  private getNFTs = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const blockchain = request.params.blockchain;
      const address = request.params.address;
      const { chainId }: BoltXQuery = request.query;

      switch (blockchain) {
        case BLOCKCHAIN.ETHEREUM: {
          const data = await this._nftService.getEthNfts(address, chainId);
          return response.send(data);
        }

        case BLOCKCHAIN.POLYGON: {
          const data = await this._nftService.getPolygonNfts(address, chainId);
          return response.send(data);
        }

        case BLOCKCHAIN.ZILLIQA: {
          const data = await this._zilliqaService.getZilliqaNFTs(address);
          return response.send(data);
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

export default NftsController;
