import { NextFunction, Request, Response } from 'express';

import { SLACK_CONFIG } from '_app/config';
import { RadioStationDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class RadioStationController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.RADIO_STATIONS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getRadioStations);
    this.router.get(`${this.path}/:id`, adminAuthMiddleware(), this.getRadioStation);
    this.router.post(
      `${this.path}/`,
      adminAuthMiddleware(),
      validationMiddleware(RadioStationDto),
      this.createRadioStation,
    );
    this.router.put(
      `${this.path}/:id`,
      adminAuthMiddleware(),
      validationMiddleware(RadioStationDto),
      this.updateRadioStation,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteRadioStation);
    this.router.post(`${this.path}/:id/trending`, adminAuthMiddleware(), this.addTrendingRadioStation);
    this.router.delete(`${this.path}/:id/trending`, adminAuthMiddleware(), this.deleteTrendingRadioStation);
  }

  private getRadioStation = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const radioStationId = request.params.id;
      const data = await this._radioStationService.getRadioStation(radioStationId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getRadioStations = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._radioStationService.getRadioStations(
        limit,
        page,
        skip,
        query,
        orderBy.toString(),
        'admin',
      );
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createRadioStation = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const radioStationData: RadioStationDto = request.body;
      const data = await this._radioStationService.createRadioStation(radioStationData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateRadioStation = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const radioStationId = request.params.id;
      const radioStationData: RadioStationDto = request.body;
      const existingRadioStation = await this._radioStationService.getRadioStation(radioStationId);
      const data = await this._radioStationService.updateRadioStation(radioStationId, radioStationData);
      if (radioStationData.status !== existingRadioStation.status) {
        let status = '';
        let color;
        if (radioStationData.status === 'active') {
          status = 'Online';
          color = '#00FF00';
        } else {
          status = 'Offline';
          color = '#FF0000';
        }
        if (status.trim().length > 0) {
          const message = `Radio Station Update: *${data.title}* went ${status}!`;
          this._slackService.sendWebhookMessage(SLACK_CONFIG.BOLT_LIVE_CHANNEL_SUPPORT, message, color);
        }
      }
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteRadioStation = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const radioStationId = request.params.id;
      const data = await this._radioStationService.deleteRadioStation(radioStationId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private addTrendingRadioStation = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const radioStationId = request.params.id;
      await this._radioStationService.addTrendingRadioStation(radioStationId);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private deleteTrendingRadioStation = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const radioStationId = request.params.id;
      await this._radioStationService.deleteTrendingRadioStation(radioStationId);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}

export default RadioStationController;
