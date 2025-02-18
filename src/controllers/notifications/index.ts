import { LoggerFactory } from '_app/factories';

import UserNotificationController from './user.notification.controller';

export const notificationControllers = (logger: LoggerFactory) => {
  return [new UserNotificationController(logger)];
};
