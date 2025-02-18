import * as Logger from 'bunyan';

import { BoltLogger } from '_app/utils';

/**
 * Base service that handles abstracted logic common to all services in the application
 */
export abstract class BaseService {
  public logger: Logger;
  /**
   * The base service constructor is responsible for setting up the logger name
   * @constructor
   */
  protected constructor(loggerName: string = 'service') {
    this.logger = BoltLogger.getNamedLogger(loggerName);
  }
}
