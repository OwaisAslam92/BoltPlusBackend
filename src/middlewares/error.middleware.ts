import * as Logger from 'bunyan';
import { ErrorRequestHandler, NextFunction, Request, Response } from 'express';

import { HttpException } from '_app/exceptions';

function errorMiddleware(logger?: Logger): ErrorRequestHandler {
  return (error: HttpException, request: Request, response: Response, next: NextFunction) => {
    if (logger) {
      logger.error({
        url: request.url,
        method: request.method,
        request: request.body,
        header: request.headers,
        status: error.status,
        error: {
          stack: error.stack,
          message: (error as any)?.response?.data?.errorMessage || error.message,
          errorCode: (error as any)?.response?.data?.code || error.errorCode,
          status: error.status,
          name: error.name,
          data: (error as any)?.response?.data,
        },
      });
    }
    const status = error.status || 500;
    const message = error.message || 'Something went wrong';
    const errorCode = error.errorCode || undefined;
    response.status(status).send({
      message,
      status,
      errorCode,
    });
  };
}

export default errorMiddleware;
