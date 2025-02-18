import { NextFunction, Request, Response } from 'express';

import { ApiTokenDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, queryIdValidator, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

export class ApiTokenController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.API_TOKEN);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getTokens);
    this.router.post(`${this.path}/`, validationMiddleware(ApiTokenDto), adminAuthMiddleware(), this.createToken);
    this.router.put(
      `${this.path}/:id`,
      queryIdValidator('Token'),
      validationMiddleware(ApiTokenDto),
      adminAuthMiddleware(),
      this.updateToken,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteToken);
  }

  private getTokens = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, limit } = getPaginator(request);
      const data = await this._apiTokenService.getTokens(limit, page);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createToken = async (request: Request, response: Response, next: NextFunction) => {
    const tokenData: ApiTokenDto = request.body;
    try {
      const data = await this._apiTokenService.createToken(tokenData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateToken = async (request: Request, response: Response, next: NextFunction) => {
    const tokenId = request.params.id;
    const tokenData: ApiTokenDto = request.body;
    try {
      const data = await this._apiTokenService.updateToken(tokenId, tokenData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteToken = async (request: Request, response: Response, next: NextFunction) => {
    const tokenId = request.params.id;
    try {
      await this._apiTokenService.deleteToken(tokenId);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
