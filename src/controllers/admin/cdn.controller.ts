import { NextFunction, Request, Response } from 'express';

import { CreateCdnDto, UpdateCdnDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, queryIdValidator, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

export class CdnController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.CDN);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getCdns);
    this.router.post(`${this.path}/`, validationMiddleware(CreateCdnDto), adminAuthMiddleware(), this.createCDN);
    this.router.put(
      `${this.path}/:id`,
      queryIdValidator('CDN'),
      validationMiddleware(UpdateCdnDto),
      adminAuthMiddleware(),
      this.updateCDN,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteCDN);
  }

  private getCdns = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, limit } = getPaginator(request);
      const data = await this._cdnService.getCDNs(limit, page);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createCDN = async (request: Request, response: Response, next: NextFunction) => {
    const body: CreateCdnDto = request.body;
    try {
      const data = await this._cdnService.createCDN(body);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateCDN = async (request: Request, response: Response, next: NextFunction) => {
    const cdnId = request.params.id;
    const body: UpdateCdnDto = request.body;
    try {
      const data = await this._cdnService.updateCDN(cdnId, body);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteCDN = async (request: Request, response: Response, next: NextFunction) => {
    const cdnId = request.params.id;
    try {
      await this._cdnService.deleteCDN(cdnId);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
