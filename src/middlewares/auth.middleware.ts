import { NextFunction, RequestHandler, Response } from 'express';
import * as jwt from 'jsonwebtoken';

import { ErrorCode } from '_app/enums';
import { AuthenticationTokenMissingException, HttpException, WrongAuthenticationTokenException } from '_app/exceptions';
import { DataStoredInToken, RequestWithTrackInfo } from '_app/interfaces';
import { userModel } from '_app/models';
import { TrackService } from '_app/services/track.service';

interface AuthMiddlewareParams {
  skipAuthorization?: boolean;
}

function authMiddleware<T>(params: AuthMiddlewareParams = undefined): RequestHandler {
  const { skipAuthorization } = params || {};
  return async (request: RequestWithTrackInfo, response: Response, next: NextFunction) => {
    const header = request.headers['authorization'];
    const token = header && header.replace(/^Bearer\s+/, '');

    if (!token && skipAuthorization) {
      next();
      return;
    }

    if (token) {
      try {
        const secret = process.env.JWT_SECRET;
        const verificationResponse = jwt.verify(token, secret) as DataStoredInToken;
        const user = await userModel.findById(verificationResponse._id);

        if (!skipAuthorization && user?.otpEnabled && !verificationResponse.otpVerified) {
          // two step verification
          response
            .status(401)
            .send({ message: 'Two step verification code is required.', errorCode: ErrorCode.MFA_ENABLED });
          return;
        }

        // check if it's register token
        if (verificationResponse.isRegisterToken) {
          if (skipAuthorization) {
            request.user = user;
            TrackService.getInstance().updateDevice(request.trackInfo.device, {
              device: request.trackInfo.device,
              user: user._id,
            });
            next();
            return;
          }
          next(new WrongAuthenticationTokenException('Please complete your onboarding.'));
          return;
        }

        if (user?.suspended) {
          next(new HttpException(401, 'Account suspended.'));
          return;
        }

        if (user) {
          request.user = user;
          if (!user.emailVerified) {
            if (skipAuthorization) {
              next();
              return;
            }
            next(new HttpException(403, 'Please verify your email address.'));
            return;
          }
          next();
        } else {
          next(new WrongAuthenticationTokenException());
          return;
        }
      } catch (error) {
        next(new WrongAuthenticationTokenException());
        return;
      }
    } else {
      next(new AuthenticationTokenMissingException());
    }
  };
}

export default authMiddleware;
