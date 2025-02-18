import { NextFunction, Request, Response } from 'express';

import { CarouselDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class CarouselController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.CAROUSELS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getCarousels);
    this.router.post(`${this.path}/`, adminAuthMiddleware(), validationMiddleware(CarouselDto), this.createCarousel);
    this.router.put(`${this.path}/:id`, adminAuthMiddleware(), validationMiddleware(CarouselDto), this.updateCarousel);
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteCarousel);
  }

  private getCarousels = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._carouselService.getCarousels(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createCarousel = async (request: Request, response: Response, next: NextFunction) => {
    const carouselData: CarouselDto = request.body;
    try {
      const data = await this._carouselService.createCarousel(carouselData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateCarousel = async (request: Request, response: Response, next: NextFunction) => {
    const carouselId = request.params.id;
    const carouselData: CarouselDto = request.body;
    try {
      const data = await this._carouselService.updateCarousel(carouselId, carouselData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteCarousel = async (request: Request, response: Response, next: NextFunction) => {
    const carouselId = request.params.id;
    try {
      const data = await this._carouselService.deleteCarousel(carouselId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default CarouselController;
