import { NextFunction, Request, Response } from 'express';

import { MintDto, NftNameDto } from '_app/dtos/mint.dto';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { validationMiddleware } from '_app/middlewares';

class MintController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/mint', loggerFactory.getNamedLogger('mint-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/freeAvailable`, validationMiddleware(NftNameDto), this.freeAvailable);
    this.router.post(`${this.path}/nameAvailable`, validationMiddleware(NftNameDto), this.nameAvailable);
    this.router.post(`${this.path}/generateImage`, validationMiddleware(NftNameDto), this.generateImage);
    this.router.post(`${this.path}/new`, validationMiddleware(MintDto), this.mintNft);
  }

  private freeAvailable = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._mintService.freeAvailable();
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private nameAvailable = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { name }: NftNameDto = request.body;
      const data = await this._mintService.nameAvailable(name);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private generateImage = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { name }: NftNameDto = request.body;
      const data = await this._mintService.generateImage(name);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private mintNft = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const mintData: MintDto = request.body;
      await this._mintService.mint(mintData);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}

export default MintController;
