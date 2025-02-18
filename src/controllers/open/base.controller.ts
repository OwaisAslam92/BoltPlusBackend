import { OPEN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';

export class BaseController extends Controller {
  constructor(loggerFactory: LoggerFactory, subPath: OPEN_ENDPOINT) {
    super('/open', loggerFactory.getNamedLogger(`open-${subPath}-controller`));
    this.subPath = subPath;
    this.path = this.path + '/' + subPath;
  }
}
