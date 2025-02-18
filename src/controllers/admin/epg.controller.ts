import { NextFunction, Request, Response } from 'express';

import { EpgDto, ProgramDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class EpgController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.EPGS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getEpgs);
    this.router.post(`${this.path}/`, adminAuthMiddleware(), validationMiddleware(EpgDto), this.createEpg);
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteEpg);

    this.router.get(`${this.path}/:id`, adminAuthMiddleware(), this.getEpg);
    this.router.post(
      `${this.path}/programs`,
      adminAuthMiddleware(),
      validationMiddleware(ProgramDto),
      this.createProgram,
    );
    this.router.put(
      `${this.path}/programs/:id`,
      adminAuthMiddleware(),
      validationMiddleware(ProgramDto),
      this.updateProgram,
    );
    this.router.delete(`${this.path}/programs/:id`, adminAuthMiddleware(), this.deleteProgram);
  }

  private getEpg = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const epgId = request.params.id;
      const data = await this._epgService.getPrograms(epgId, limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getEpgs = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._epgService.getEpgs(limit, page, skip, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createEpg = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const epgData: EpgDto = request.body;
      const data = await this._epgService.createEpg(epgData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteEpg = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const epgId = request.params.id;
      const data = await this._epgService.deleteEpg(epgId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createProgram = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const programData: ProgramDto = request.body;
      const data = await this._epgService.createProgram(programData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateProgram = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const programId = request.params.id;
      const programData: ProgramDto = request.body;
      const data = await this._epgService.updateProgram(programId, programData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteProgram = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const programId = request.params.id;
      const data = await this._epgService.deleteProgram(programId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default EpgController;
