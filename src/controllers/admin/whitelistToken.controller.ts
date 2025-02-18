import { NextFunction, Request, Response } from 'express';

import { WhitelistTokenDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class WhitelistTokenController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.WHITELIST_TOKENS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(
      `${this.path}/`,
      adminAuthMiddleware(),
      validationMiddleware(WhitelistTokenDto),
      this.addWhitelistToken,
    );
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getWhitelistTokens);
    this.router.put(
      `${this.path}/:id`,
      adminAuthMiddleware(),
      validationMiddleware(WhitelistTokenDto),
      this.updateWhitelistToken,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteWhitelistToken);
  }

  private getWhitelistTokens = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._whitelistTokenService.getWhitelistTokens(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private addWhitelistToken = async (request: Request, response: Response, next: NextFunction) => {
    const tokenData: WhitelistTokenDto = request.body;
    try {
      const data = await this._whitelistTokenService.createWhitelistToken(tokenData);
      // const contractData = await this._boltpayService.addWhitelist(tokenData.contractAddress, 500);

      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateWhitelistToken = async (request: Request, response: Response, next: NextFunction) => {
    const tokenId = request.params.id;
    const tokenData: WhitelistTokenDto = request.body;
    try {
      const data = await this._whitelistTokenService.updateWhitelistToken(tokenId, tokenData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteWhitelistToken = async (request: Request, response: Response, next: NextFunction) => {
    const tokenId = request.params.id;
    try {
      const data = await this._whitelistTokenService.deleteWhitelistToken(tokenId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default WhitelistTokenController;
