import { LoggerFactory } from '_app/factories';

import { MessageController } from './message.controller';
import { StreamPollController } from './streamPoll.controller';
import { StreamSessionController } from './streamSession.controller';

export const liveStreamControllers = (logger: LoggerFactory) => {
  return [new StreamSessionController(logger), new StreamPollController(logger), new MessageController(logger)];
};
