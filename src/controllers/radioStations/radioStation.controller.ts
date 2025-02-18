import { NextFunction, Request, Response } from 'express';

import { RadioStationFollowDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware, validationMiddleware } from '_app/middlewares';
import { RadioStationService } from '_app/services';
import { getPaginator } from '_app/utils';

class RadioStationController extends Controller {
  private radioStationService = new RadioStationService();

  constructor(loggerFactory: LoggerFactory) {
    super('/radiostations', loggerFactory.getNamedLogger('radio-stations-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, authMiddleware(), this.getRadioStations);
    this.router.post(
      `${this.path}/follow/:id`,
      validationMiddleware(RadioStationFollowDto),
      authMiddleware(),
      this.followRadioStation,
    );
    this.router.get(`${this.path}/follow`, authMiddleware(), this.getFollowedRadioStations);
    this.router.get(`${this.path}/:id`, authMiddleware(), this.getRadioStation);
  }

  private getRadioStations = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this.radioStationService.getRadioStations(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getRadioStation = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { id } = request.params;
      const data = await this.radioStationService.getRadioStation(id as string);
      if (data) {
        let result = {};
        const geoBlocked = this._geoIpService.isGeoBlocked(request, data);
        if (geoBlocked) {
          result = {
            data,
            geoBlocked,
            message: 'Sorry, you cannot listen this channel from your country or region.',
            errorCode: 403,
          };
          response.status(403);
        } else {
          result = {
            data,
            geoBlocked,
          };
        }
        response.send(result);
      } else {
        next(new NotFoundException('RadioStation'));
      }
    } catch (error) {
      next(error);
    }
  };

  private followRadioStation = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { follow } = request.body as RadioStationFollowDto;
      const radioStationId = request.params.id;
      await this._radioStationService.followRadioStation(follow, radioStationId, currentUser._id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private getFollowedRadioStations = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const channels = await this.radioStationService.getFollowedRadioStations(currentUser._id);
      response.send(channels);
    } catch (error) {
      next(error);
    }
  };
}

export default RadioStationController;
