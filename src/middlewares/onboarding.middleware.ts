import { NextFunction, RequestHandler, Response } from 'express';
import * as jwt from 'jsonwebtoken';

import { AuthenticationTokenMissingException, WrongAuthenticationTokenException } from '_app/exceptions';
import { DataStoredInToken, RequestWithUser } from '_app/interfaces';
import { userModel } from '_app/models';

function onboardingMiddleware<T>(): RequestHandler {
  return async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const header = request.headers['authorization'];
    const token = header && header.replace(/^Bearer\s+/, '');
    if (token) {
      try {
        const secret = process.env.JWT_SECRET;
        const verificationResponse = jwt.verify(token, secret) as DataStoredInToken;
        if (!verificationResponse.isRegisterToken) {
          next(new WrongAuthenticationTokenException('Invalid register token.'));
          return;
        }
        const user = await userModel.findById(verificationResponse._id);
        if (user) {
          request.user = user;
          next();
        } else {
          next(new WrongAuthenticationTokenException('Invalid register token.'));
        }
      } catch (error) {
        next(new WrongAuthenticationTokenException('Invalid register token.'));
      }
    } else {
      next(new AuthenticationTokenMissingException());
    }
  };
}

export default onboardingMiddleware;
