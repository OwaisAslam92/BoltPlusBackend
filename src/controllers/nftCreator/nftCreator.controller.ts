import { NextFunction, Request, Response } from 'express';

import { NftFollowDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

class NftCreatorController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/nftcreators', loggerFactory.getNamedLogger('nftCreator-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, authMiddleware(), this.getNftCreators);
    this.router.get(`${this.path}/:id`, authMiddleware(), this.getNftCreator);
    this.router.post(`${this.path}/:id/follow`, authMiddleware(), this.followNftProfile);
  }

  private getNftCreators = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const result = await this._nftProfileService.getNftCreators(limit, page, skip, request.user as User, query);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getNftCreator = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const nftCreatorId = request.params.id; // slug or mongoId
      const data = await this._nftProfileService.getNftCreator(nftCreatorId, request.user as User);
      const openseaData = await this._openseaService.getCollectionBySlug(data.slug);
      response.send({ ...data.toJSON(), details: openseaData.collection });
    } catch (error) {
      next(error);
    }
  };

  private followNftProfile = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { follow } = request.body as NftFollowDto;
      const id = request.params.id;
      const nftProfile = await this._nftProfileService.getNftCreator(id);
      if (nftProfile) {
        await this._nftProfileService.followNftProfile(follow, nftProfile._id, currentUser._id);
        response.status(204).send();
      } else {
        next(new NotFoundException('Nft Profile'));
      }
    } catch (error) {
      next(error);
    }
  };
}

export default NftCreatorController;
