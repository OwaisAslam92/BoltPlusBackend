import { LoggerFactory } from '_app/factories';

import RadioStationController from './radioStation.controller';

export const radioStationControllers = (logger: LoggerFactory) => {
  return [new RadioStationController(logger)];
};
