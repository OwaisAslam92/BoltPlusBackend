import { LoggerFactory } from '_app/factories';

import NftCreatorController from '../nftCreator/nftCreator.controller';
import DashboardController from './dashboard.nftCreator.controller';

export const nftCreatorControllers = (logger: LoggerFactory) => {
  return [new NftCreatorController(logger), new DashboardController(logger)];
};
