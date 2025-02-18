import { NextFunction, RequestHandler, Response } from 'express';

import { NotAuthorizedException } from '_app/exceptions';
import { RequestWithUser, TrxRequest } from '_app/interfaces';
import { BoltpayService } from '_app/services';

function verifyTrxRequest<T>(): RequestHandler {
  return async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const { tokenAddress, tokenFrom, tokenTo, amount, time, signature }: TrxRequest = request.body;

    const boltpayService = BoltpayService.getInstance();
    if (boltpayService.verifyTransaction(tokenAddress, tokenFrom, tokenTo, amount, time, signature)) {
      return next();
    } else {
      return next(new NotAuthorizedException());
    }
  };
}

export default verifyTrxRequest;
