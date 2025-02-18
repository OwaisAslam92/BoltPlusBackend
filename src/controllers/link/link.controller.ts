import { NextFunction, Request, Response } from 'express';

import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { CampaignService } from '_app/services';
import { getIpAddressInfo } from '_app/utils';

class LinkController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/c', loggerFactory.getNamedLogger('link-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/:id`, this.createRecord);
  }

  private createRecord = async (request: Request, response: Response, next: NextFunction) => {
    let ipAddress = '';
    const ipAddresses = request.headers['x-forwarded-for'] || request.socket.remoteAddress;
    if (typeof ipAddresses == 'string') {
      if (ipAddresses.includes(',')) {
        ipAddress = ipAddresses.split(',')[0];
      } else {
        ipAddress = ipAddresses;
      }
    } else if (typeof ipAddresses == 'object') {
      ipAddress = ipAddresses ? ipAddresses[0] : '';
    }

    const ipAddressInfo: any = await getIpAddressInfo(ipAddress);
    const country = ipAddressInfo.code;

    let redirectUrl = '';
    if (request.headers['accept'] && request.headers['accept'] !== '*/*') {
      const referer = request.headers['referer']
        ? request.headers['referer'].replace('https://', '').replace('http://', '').split('/')[0]
        : 'Direct';
      const { targetUrl, cid } = await this._campaignService.createClickRecord(
        request.params.id,
        ipAddress,
        country,
        referer,
        request.headers,
      );
      if (targetUrl.includes('oneforboltx')) {
        switch (true) {
          case request.headers['user-agent'].includes('iPhone'):
            redirectUrl = `https://apps.apple.com/us/app/bolt-x/id1485682208?cid=${cid}`;
            break;
          case request.headers['user-agent'].includes('Android'):
            redirectUrl = `https://play.google.com/store/apps/details?id=com.bolt.pegasus&cid=${cid}`;
            break;
          default:
            redirectUrl = `https://www.boltx.app?cid=${cid}`;
            break;
        }
      } else if (targetUrl.includes('oneforbolt+')) {
        switch (true) {
          case request.headers['user-agent'].includes('iPhone'):
            redirectUrl = `https://apps.apple.com/us/app/id1461711344?cid=${cid}`;
            break;
          case request.headers['user-agent'].includes('Android'):
            redirectUrl = `https://play.google.com/store/apps/details?id=com.bolt.plus&cid=${cid}`;
            break;
          default:
            redirectUrl = `https://boltplus.tv/download?cid=${cid}`;
            break;
        }
      } else {
        redirectUrl = targetUrl + (targetUrl.includes('?') ? `&cid=${cid}` : `?cid=${cid}`);
      }
    } else {
      const referer = request.headers['referer']
        ? request.headers['referer'].replace('https://', '').replace('http://', '').split('/')[0]
        : 'Direct';
      redirectUrl = await this._campaignService.createImpressionRecord(
        request.params.id,
        ipAddress,
        country,
        referer,
        request.headers,
      );
    }
    response.redirect(redirectUrl);
    response.end();
  };
}

export default LinkController;
