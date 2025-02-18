import { NextFunction, Request, Response } from 'express';

import { TokenDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import checkDuppicateMiddleware from '_app/middlewares/checkDuplicateToken.middleware';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class TokenController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.CRYPTO_TOKENS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getTokens);
    this.router.post(
      `${this.path}/`,
      adminAuthMiddleware(),
      validationMiddleware(TokenDto),
      checkDuppicateMiddleware(),
      this.createToken,
    );
    this.router.put(`${this.path}/:id`, adminAuthMiddleware(), validationMiddleware(TokenDto), this.updateToken);
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteToken);
  }

  private getTokens = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._tokenService.getTokens(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createToken = async (request: Request, response: Response, next: NextFunction) => {
    const tokenData: TokenDto = request.body;
    try {
      const data = await this._tokenService.createToken(tokenData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateToken = async (request: Request, response: Response, next: NextFunction) => {
    const tokenId = request.params.id;
    const tokenData: TokenDto = request.body;
    try {
      const data = await this._tokenService.updateToken(tokenId, tokenData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteToken = async (request: Request, response: Response, next: NextFunction) => {
    const tokenId = request.params.id;
    try {
      const data = await this._tokenService.deleteToken(tokenId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default TokenController;
