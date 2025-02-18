import * as Logger from 'bunyan';
import { ErrorRequestHandler, NextFunction, Request, RequestHandler, Response } from 'express';
import * as jwt from 'jsonwebtoken';

function loggerMiddleware<T>(logger: Logger): RequestHandler {
  return (request: Request, response: Response, next: NextFunction) => {
    response.on('finish', () => {
      if (!(response.statusCode === 200 || response.statusCode === 204)) {
        return;
      }

      try {
        const authHeader = request.headers['authorization'];
        const authToken = authHeader && authHeader.replace(/^Bearer\s+/, '');
        const tokenPayload = jwt.decode(authToken) as any;
        const uid = tokenPayload?._id;
        delete tokenPayload?._id;
        logger.debug({
          url: request.url,
          method: request.method,
          request: request.body,
          header: request.headers,
          status: response.statusCode,
          uid,
          ...tokenPayload,
        });
      } catch (error) {
        console.log('logging error: ', error);
      }
    });
    next();
  };
}

export default loggerMiddleware;
