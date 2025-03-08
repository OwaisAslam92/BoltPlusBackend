import { NextFunction, Request, Response } from 'express';
import { ProductTwoDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { ProductTwoService } from '_app/services';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class ProductTwoController extends AdminBaseController {
  private productTwoService = new ProductTwoService();

  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.PRODUCT_TWO);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getProductTwos);
    this.router.post(
      `${this.path}/`,
      adminAuthMiddleware(),
      validationMiddleware(ProductTwoDto),
      this.createProductTwo,
    );
    this.router.put(
      `${this.path}/:id`,
      adminAuthMiddleware(),
      validationMiddleware(ProductTwoDto),
      this.updateProductTwo,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteProductTwo);
}

  private getProductTwos = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this.productTwoService.getProductTwos(limit, page, skip, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createProductTwo = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const productTwoData: ProductTwoDto = request.body;
      const data = await this.productTwoService.createProductTwo(productTwoData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateProductTwo = async (request: Request, response: Response, next: NextFunction) => {
    const productTwoId = request.params.id;
    const productTwoData: ProductTwoDto = request.body;
    try {
      const data = await this.productTwoService.updateProductTwo(productTwoId, productTwoData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteProductTwo = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const productTwoId = request.params.id;
      const data = await this.productTwoService.deleteProductTwo(productTwoId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default ProductTwoController;