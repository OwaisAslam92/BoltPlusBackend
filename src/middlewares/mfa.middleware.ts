import { NextFunction, RequestHandler, Response } from 'express';
import * as jwt from 'jsonwebtoken';

import {
  AuthenticationTokenMissingException,
  HttpException,
  NotFoundException,
  WrongAuthenticationTokenException,
} from '_app/exceptions';
import { DataStoreInMFAToken, RequestWithTrackInfo } from '_app/interfaces';
import { userModel } from '_app/models';
import { BoltLogger } from '_app/utils';

interface MFAMiddlewareParams {}

export function mfaMiddleware<T>(_: MFAMiddlewareParams = undefined): RequestHandler {
  return async (request: RequestWithTrackInfo, response: Response, next: NextFunction) => {
    const header = request.headers['authorization'];
    const token = header && header.replace(/^Bearer\s+/, '');
    if (token) {
      try {
        const secret = process.env.JWT_SECRET;
        const verificationResponse = jwt.verify(token, secret) as DataStoreInMFAToken;
        const user = await userModel.findById(verificationResponse._id);
        if (!user) {
          next(new NotFoundException('User'));
          return;
        }

        if (!user.emailVerified) {
          next(new HttpException(403, 'Please verify your email address.'));
          return;
        }

        if (!user.otpEnabled) {
          next(new HttpException(400, 'Please enable two step verification first.'));
          return;
        }

        request.user = user;
        next();
      } catch (error) {
        BoltLogger.getNamedLogger('mfa-middlware').error(error);
        next(new WrongAuthenticationTokenException());
      }
    } else {
      next(new AuthenticationTokenMissingException());
    }
  };
}
