import * as Logger from 'bunyan';
import * as BunyanLoggly from 'bunyan-loggly';

import { Env } from '_app/config';
import { LoggerConfiguration } from '_app/interfaces';

const os = require('os');

/**
 * LoggerFactory provides a generic logger instance which can be used to spawn child loggers for specific classes
 */
class LoggerFactory {
  public logger: Logger;

  constructor(configuration: LoggerConfiguration) {
    const { service, logglyToken, logglySubdomain, tag } = configuration;

    // const loggly = new BunyanLoggly({
    //   token: logglyToken,
    //   subdomain: logglySubdomain,
    //   tags: [tag],
    // });

    const streams =
      Env.IS_PROD || Env.IS_STAGING
        ? [
            {
              type: Env.IS_PROD || Env.IS_STAGING ? 'rotating-file' : undefined,
              path: os.type() === 'Windows_NT' ? 'C:/WINDOWS/system32/config/bolt/bolt.log' : '/var/log/bolt/bolt.log',
              period: '1d', // daily rotation
              count: 2,
            },
          ]
        : [];

    const options: Logger.LoggerOptions = {
      name: service,
      level: Logger.levelFromName.debug,
      serializers: Logger.stdSerializers,
      env: tag,
      streams,
    };

    this.logger = Logger.createLogger(options);
  }

  /**
   * Gets a child instance of a logger with specific name
   */
  public getNamedLogger(loggerName: string): Logger {
    return this.logger.child({ loggerName });
  }

  /**
   * Simple way to log debug data with logger name any where (could be used in any ts file)
   * ex, BoltLogger.log('logger-name', data)
   */
  public log(loggerName: string, data: any) {
    this.logger.child({ loggerName }).debug(data);
  }

  /**
   * Simple way to log errors with logger name any where (could be used in any ts file)
   * ex, BoltLogger.logError('logger-name', error)
   */
  public logError(loggerName: string, error: any) {
    if (!Env.IS_PROD) {
      console.log(`Errors on #${loggerName}: `, error);
    }
    this.logger.child({ loggerName }).error(error);
  }
}

export { LoggerFactory };
