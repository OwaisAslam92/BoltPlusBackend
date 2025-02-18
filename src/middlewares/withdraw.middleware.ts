import { NextFunction, RequestHandler, Response } from 'express';
import * as jwt from 'jsonwebtoken';

import { BOLT_HEADERS } from '_app/config';
import { ErrorCode } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { DataStoredInWithdrawToken, RequestWithUser, User } from '_app/interfaces';

interface WithdrawMiddlewareParams {}

export function withdrawMiddleware<T>(_: WithdrawMiddlewareParams = undefined): RequestHandler {
  return async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const user = request.user as User;
    const errorCode = user.secureWithdraw ? ErrorCode.MFA_TOKEN_REQUIRED : ErrorCode.MFA_NOT_ENABLED;

    const withdrawToken = request.headers[BOLT_HEADERS.WITHDRAW] as string;
    if (!withdrawToken) {
      next(new HttpException(403, 'Two step verification required.', errorCode));
      return;
    }

    try {
      const secret = process.env.JWT_SECRET;
      const tokenResponse = jwt.verify(withdrawToken, secret) as DataStoredInWithdrawToken;
      if (!tokenResponse) {
        next(new HttpException(403, 'Two step verification required.', errorCode));
        return;
      }

      next();
    } catch (error) {
      next(new HttpException(403, 'Two step verification required.', errorCode));
    }
  };
}
