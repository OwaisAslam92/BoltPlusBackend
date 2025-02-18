import { LoggerFactory } from '_app/factories';

import { ChannelController } from './channel.controller';

export const openControllers = (logger: LoggerFactory) => {
  return [new ChannelController(logger)];
};
