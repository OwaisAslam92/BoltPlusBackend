import { LoggerFactory } from '_app/factories';
import { LoggerConfiguration } from '_app/interfaces';

const logConfig: LoggerConfiguration = {
  service: 'bolt-api',
  logglyToken: process.env.LOGGLY_TOKEN,
  logglySubdomain: process.env.LOGGLY_SUBDOMAIN,
  tag: process.env.APP_ENV,
};
const loggerFactory = new LoggerFactory(logConfig);

export { loggerFactory as BoltLogger };
