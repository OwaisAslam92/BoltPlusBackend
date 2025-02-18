import * as http from 'http';
import * as jwt from 'jsonwebtoken';
import { Socket } from 'socket.io';
import { ExtendedError } from 'socket.io/dist/namespace';
import { DefaultEventsMap } from 'socket.io/dist/typed-events';

import { Env, STATIC_QUERY } from '_app/config';
import { HttpException } from '_app/exceptions';
import { DataStoredInToken, User } from '_app/interfaces';
import { userModel } from '_app/models';

interface SocketRequest extends http.IncomingMessage {
  user: User;
}
export function socketAuthMiddleware() {
  return async (
    socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, any>,
    next: (err?: ExtendedError) => void,
  ) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization;
      const secret = Env.JWT_SECRET;
      if (token) {
        const verificationResponse = jwt.verify(token, secret) as DataStoredInToken;
        const user = await userModel.findOne({ _id: verificationResponse._id }, STATIC_QUERY.RestrictedUserQuery);

        if (user?.suspended) {
          throw new HttpException(401, 'Account suspended.');
        }

        (socket.request as SocketRequest).user = user;
      }
      next();
    } catch (error) {
      (socket.request as SocketRequest).user = null;
      next();
    }
  };
}
