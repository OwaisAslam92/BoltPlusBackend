import { LoggerFactory } from '_app/factories';

import ChannelController from './channel.controller';
import DashboardController from './dashboard.channel.controller';

export const channelsControllers = (logger: LoggerFactory) => {
  return [new ChannelController(logger), new DashboardController(logger)];
};
