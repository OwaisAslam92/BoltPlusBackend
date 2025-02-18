import { NextFunction, Request, Response } from 'express';

import { AdvertisementDto, ProgramDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { AdvertisementService } from '_app/services';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class AdvertisementController extends AdminBaseController {
  private advertisementService = new AdvertisementService();

  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.ADVERTISEMENTS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getAdvertisements);
    this.router.post(
      `${this.path}/`,
      adminAuthMiddleware(),
      validationMiddleware(AdvertisementDto),
      this.createAdvertisement,
    );
    this.router.put(
      `${this.path}/:id`,
      adminAuthMiddleware(),
      validationMiddleware(AdvertisementDto),
      this.updateAdvertisement,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteAdvertisement);
  }

  private getAdvertisements = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this.advertisementService.getAdvertisements(limit, page, skip, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createAdvertisement = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const advertisementData: AdvertisementDto = request.body;
      const data = await this.advertisementService.createAdvertisement(advertisementData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateAdvertisement = async (request: Request, response: Response, next: NextFunction) => {
    const advertisementId = request.params.id;
    const advertisementData: AdvertisementDto = request.body;
    try {
      const data = await this.advertisementService.updateAdvertisement(advertisementId, advertisementData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteAdvertisement = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const advertisementId = request.params.id;
      const data = await this.advertisementService.deleteAdvertisement(advertisementId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default AdvertisementController;
