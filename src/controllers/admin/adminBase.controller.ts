import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';

type VERSIONS = undefined | 'v2';

export class AdminBaseController extends Controller {
  constructor(loggerFactory: LoggerFactory, subPath: ADMIN_ENDPOINT, version: VERSIONS = undefined) {
    super(
      `${version ? `/${version}` : ''}/admin`,
      loggerFactory.getNamedLogger(`admin-${subPath}-controller${version ? `-${version}` : ''}`),
    );
    this.subPath = subPath;
    this.path = this.path + '/' + subPath;
  }
}
