import { NextFunction, Request, RequestHandler, Response } from 'express';

import { Env } from '_app/config';
import { HttpException } from '_app/exceptions';
import { ApiTokenService } from '_app/services';
import { BoltLogger } from '_app/utils';

interface ApiTokenMiddlewareParams {}

export function apiTokenMiddleware<T>(_: ApiTokenMiddlewareParams = undefined): RequestHandler {
  return async (request: Request, response: Response, next: NextFunction) => {
    try {
      if (Env.IS_TESTING) {
        next();
        return;
      }

      const token = request.headers['bolt-api-key'] as string;
      if (!token) {
        next(new HttpException(401, 'Unauthorized.'));
        return;
      }
      await ApiTokenService.getInstance().parseApiToken(token);

      if (request?.url?.includes('/open/channels/linear')) {
        next();
        return;
      }

      BoltLogger.log('api-token-middleware', {
        url: request.url,
        method: request.method,
        request: request.body,
        header: request.headers,
      });

      next();
    } catch (error) {
      next(error);
    }
  };
}
