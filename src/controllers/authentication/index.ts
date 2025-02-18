import { LoggerFactory } from '_app/factories';

import AuthenticationController from './authentication.controller';
import { MFAController } from './mfa.controller';

export const authenticationControllers = (logger: LoggerFactory) => {
  return [new AuthenticationController(logger), new MFAController(logger)];
};
