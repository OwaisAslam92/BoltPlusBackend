import { NextFunction, RequestHandler, Response } from 'express';

import { HttpException } from '_app/exceptions';
import { RequestWithTrackInfo } from '_app/interfaces';
import { TrackService } from '_app/services/track.service';
import { getIpAddress } from '_app/utils';

function trackingMiddleware<T>(bypasses: string[] = []): RequestHandler {
  return async (request: RequestWithTrackInfo, response: Response, next: NextFunction) => {
    request.device = request.headers['device'] as string;
    if (
      bypasses.includes(request.originalUrl) ||
      request.originalUrl.includes('/c/') ||
      request.originalUrl.includes('/test/') ||
      request.originalUrl.includes('/webhooks/') ||
      request.originalUrl.includes('/jobs-dashboard') ||
      request.originalUrl.includes('/open/')
      //  ||
      // request.originalUrl.includes('/vizio/feed-schema')
    ) {
      next();
    } else {
      const boltsrc = request.headers['boltsrc'] as string;
      const device = request.headers['device'] as string;
      const session = request.headers['session'] as string;
      const trackInfo = {
        product: 'unknown',
        platform: 'unknown',
        version: 'unknown',
        device,
        session,
        method: request.method,
        endpoint: request.originalUrl,
        payload: request.body,
        ipAddress: getIpAddress(request),
        host: request.headers['host'],
        userAgent: request.headers['user-agent'],
        origin: request.headers['origin'],
        referer: request.headers['referer'],
        metadata: request.headers,
      };
      const trackService = TrackService.getInstance();
      if (boltsrc && device && session) {
        trackInfo.product = boltsrc.split('/')[0];
        trackInfo.platform = boltsrc.split('/')[1];
        trackInfo.version = boltsrc.split('/')[2];
        try {
          request.trackInfo = trackInfo;
          trackService.updateDevice(device, {});
          trackService.createTrack(trackInfo);
          next();
        } catch (error) {
          next(new HttpException(400, 'Bad request'));
        }
      } else {
        await trackService.createTrack(trackInfo);
        next(new HttpException(400, 'Bad request'));
      }
    }
  };
}

export default trackingMiddleware;
