import { NextFunction, RequestHandler, Response } from 'express';

import { BLOCKCHAIN } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { RequestWithUser } from '_app/interfaces';

function supportedChainsMiddleware<T>(chains: BLOCKCHAIN[] = []): RequestHandler {
  return async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const blockchain: any = request.params.blockchain;

    if (chains.includes(blockchain)) {
      next();
    } else {
      next(new HttpException(400, 'Blockchain not supported.'));
    }
  };
}

export default supportedChainsMiddleware;
