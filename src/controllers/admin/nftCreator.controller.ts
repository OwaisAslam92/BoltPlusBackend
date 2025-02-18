import { NextFunction, Request, Response } from 'express';

import { NftOrder, NftProfileDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { hasSlugExisted, isValidSlug } from '_app/middlewares/nftCreator.middleware';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class NftCreatorController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.NFT_CREATORS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(
      `${this.path}/`,
      adminAuthMiddleware(),
      validationMiddleware(NftProfileDto),
      isValidSlug(),
      hasSlugExisted(),
      this.createNftCreator,
    );
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getNftCreators);
    this.router.get(`${this.path}/:id`, adminAuthMiddleware(), this.getNftCreator);
    this.router.put(
      `${this.path}/:id`,
      adminAuthMiddleware(),
      validationMiddleware(NftProfileDto),
      isValidSlug(),
      this.updateNftCreator,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteNftCreator);
    this.router.put(
      `${this.path}/order/:id`,
      adminAuthMiddleware(),
      validationMiddleware(NftOrder),
      this.updateNftOrder,
    );
  }

  private createNftCreator = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const nftCreatorData: NftProfileDto = request.body;
      const data = await this._nftProfileService.createNftCreator(nftCreatorData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getNftCreators = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._nftProfileService.getNftCreators(limit, page, skip, undefined, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getNftCreator = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const nftCreatorId = request.params.id;
      const data = await this._nftProfileService.getNftCreator(nftCreatorId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateNftCreator = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const nftCreatorId = request.params.id;
      const nftCreatorData: NftProfileDto = request.body;
      const data = await this._nftProfileService.updateNftCreator(nftCreatorId, nftCreatorData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteNftCreator = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const nftCreatorId = request.params.id;
      const data = await this._nftProfileService.deleteNftCreator(nftCreatorId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateNftOrder = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const nftCreatorId = request.params.id;
      const { order }: NftOrder = request.body;
      const data = await this._nftProfileService.updateNftOrder(nftCreatorId, order);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default NftCreatorController;
