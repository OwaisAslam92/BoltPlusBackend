import { OPEN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';

export class BaseController extends Controller {
  constructor(partner: string, loggerFactory: LoggerFactory) {
    super(`/partner/${partner}`, loggerFactory.getNamedLogger(`${partner}-controller`));
  }
}
