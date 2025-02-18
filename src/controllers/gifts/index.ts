import { LoggerFactory } from '_app/factories';

import GiftController from './gift.controller';

export const giftControllers = (logger: LoggerFactory) => {
  return [new GiftController(logger)];
};
