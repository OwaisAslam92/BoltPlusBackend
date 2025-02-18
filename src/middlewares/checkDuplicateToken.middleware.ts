import { NextFunction, RequestHandler, Response } from 'express';

import { HttpException } from '_app/exceptions';
import { RequestWithUser } from '_app/interfaces';
import { TokenService } from '_app/services';

function checkDuppicateMiddleware<T>(): RequestHandler {
  return async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const { contractAddress } = request.body;

    const tokenService = TokenService.getInstance();
    const token = await tokenService.getTokenByContractAddress(contractAddress);

    if (token) {
      return next(new HttpException(404, 'Duplicate contract address.'));
    } else {
      return next();
    }
  };
}

export default checkDuppicateMiddleware;
