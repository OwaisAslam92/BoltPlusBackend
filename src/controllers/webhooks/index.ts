import { LoggerFactory } from '_app/factories';

import WebhookController from './webhook.controller';

export const webhookControllers = (logger: LoggerFactory) => {
  return [new WebhookController(logger)];
};
