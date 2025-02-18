import { LoggerFactory } from '_app/factories';

import TagController from './tag.controller';

export const tagsControllers = (logger: LoggerFactory) => {
  return [new TagController(logger)];
};
