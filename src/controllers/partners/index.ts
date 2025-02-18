import { LoggerFactory } from '_app/factories';

import { BloomBergController } from './bloomberg.controller';

export const partnerControllers = (logger: LoggerFactory) => {
  return [new BloomBergController(logger)];
};
