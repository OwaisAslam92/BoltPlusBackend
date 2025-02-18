import { NextFunction, Request, Response } from 'express';

import { BOLT_APPS } from '_app/config';
import { FeedImpressionDto, UserTrackDto } from '_app/dtos';
import { LiveViewDto } from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithTrackInfo, RequestWithUser, TrackInfo, User } from '_app/interfaces';
import { authMiddleware, validationMiddleware } from '_app/middlewares';
import { UserTrackService } from '_app/services';
import { BoltLogger, getIpAddressInfo } from '_app/utils';

class TrackingController extends Controller {
  private userTrackService = new UserTrackService();

  constructor(loggerFactory: LoggerFactory) {
    super('/trackings', loggerFactory.getNamedLogger('tracking-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/`, validationMiddleware(UserTrackDto), this.trackUsers);
    this.router.post(
      `${this.path}/feed/impression`,
      authMiddleware(),
      validationMiddleware(FeedImpressionDto),
      this.createFeedImpression,
    );
    this.router.post(
      `${this.path}/live/view`,
      authMiddleware(),
      validationMiddleware(LiveViewDto),
      this.createLiveView,
    );
  }

  private trackUsers = async (request: Request, response: Response, next: NextFunction) => {
    try {
      let ipAddress = '';
      const ipAddresses = request.headers['x-forwarded-for'] || request.socket.remoteAddress;
      const productToken = request.headers['product-token'];
      if (typeof ipAddresses == 'string') {
        if (ipAddresses.includes(',')) {
          ipAddress = ipAddresses.split(',')[0];
        } else {
          ipAddress = ipAddresses;
        }
      } else if (typeof ipAddresses == 'object') {
        ipAddress = ipAddress ? ipAddresses[0] : '';
      }

      /* Disable Track For Requested John */

      //const product = BOLT_APPS.PRODUCT_TOKENS.find((item) => item.token === productToken).name;
      //const ipAddressInfo: any = await getIpAddressInfo(ipAddress);
//    const userTrack = await this.userTrackService.createUserTrack(request.body, ipAddressInfo, product);
      response.send({});
    } catch (error) {
      next(error);
    }
  };

  private createFeedImpression = async (request: RequestWithTrackInfo, response: Response, next: NextFunction) => {
    const feedImpressionData: FeedImpressionDto = request.body;
    const currentUser = request.user as User;
    const trackInfo = request.trackInfo as TrackInfo;
    try {
      const data = await this._trackService.createFeedImpression(feedImpressionData, trackInfo, currentUser);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createLiveView = async (request: RequestWithTrackInfo, response: Response, next: NextFunction) => {
    const liveViewData: LiveViewDto = request.body;
    const currentUser = request.user as User;
    const trackInfo = request.trackInfo as TrackInfo;
    BoltLogger.getNamedLogger('CreateLiveView').debug(trackInfo);
    try {
      const data = await this._trackService.createLiveView(liveViewData, trackInfo, currentUser);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default TrackingController;
