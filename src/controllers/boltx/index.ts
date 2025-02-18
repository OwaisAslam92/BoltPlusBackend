import { LoggerFactory } from '_app/factories';

import BalancesController from './balances.controller';
import CoinsController from './coins.boltx.controller';
import NftsController from './nfts.controller';
import TransactionsController from './transactions.controller';

export const boltxControllers = (logger: LoggerFactory) => {
  return [
    new BalancesController(logger),
    new NftsController(logger),
    new CoinsController(logger),
    new TransactionsController(logger),
  ];
};
