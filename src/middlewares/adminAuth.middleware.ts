import { NextFunction, RequestHandler, Response } from 'express';
import * as jwt from 'jsonwebtoken';

import { AuthenticationTokenMissingException, WrongAuthenticationTokenException } from '_app/exceptions';
import { DataStoredInToken, RequestWithUser } from '_app/interfaces';
import { adminUserModel } from '_app/models';

function adminAuthMiddleware<T>(): RequestHandler {
  return async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const header = request.headers['authorization'];
    const token = header && header.replace(/^Bearer\s+/, '');
    if (token) {
      try {
        const secret = process.env.JWT_SECRET;
        const verificationResponse = jwt.verify(token, secret) as DataStoredInToken;
        const isAdmin = verificationResponse.isAdmin;
        if (!isAdmin) {
          next(
            new WrongAuthenticationTokenException("Permission denied. You don't have permission to access this data."),
          );
        }
        const id = verificationResponse._id;
        const user = await adminUserModel.findById(id);
        const middlePath = request.path.split('/')[2];
        // if (user.permissions?.length !== 0 && !user.permissions?.includes(middlePath)) {
        //   next(
        //     new WrongAuthenticationTokenException("Permission denied. You don't have permission to access this data.")
        //   );
        // }
        if (user) {
          request.user = user;
          next();
        } else {
          next(new WrongAuthenticationTokenException());
        }
      } catch (error) {
        next(new WrongAuthenticationTokenException());
      }
    } else {
      next(new AuthenticationTokenMissingException());
    }
  };
}

export default adminAuthMiddleware;
