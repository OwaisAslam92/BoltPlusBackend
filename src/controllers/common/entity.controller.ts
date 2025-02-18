import { NextFunction, Request, Response } from 'express';

import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware } from '_app/middlewares';

class EntityController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/entity', loggerFactory.getNamedLogger('entity-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/:id`, authMiddleware(), this.getEntity);
  }

  private getEntity = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const url = request.params.id;
    const currentUser = request.user as User;

    if (!url) {
      throw new HttpException(404, 'Invalid request.');
    }

    try {
      const entity: any = await this._userService.checkBoltId(url);

      if (!entity || typeof entity === 'boolean') {
        throw new HttpException(404, 'Url not found.');
      }
      if (entity.type === 'user') {
        const user = await this._userService.getUserById(entity.originId._id, currentUser.id);
        response.send({ type: entity.type, originId: entity.originId._id, url: entity.url, data: user });
      } else if (entity.type == 'channel') {
        const geoBlocked = this._geoIpService.isGeoBlocked(request, entity.originId);
        // response.send({
        //   type: entity.type,
        //   originId: entity.originId._id,
        //   url: entity.url,
        //   data: entity.originId,
        //   geoBlocked,
        // });
        if (geoBlocked) {
          response.status(403).send({
            type: entity.type,
            originId: entity.originId._id,
            url: entity.url,
            data: entity.originId,
            geoBlocked,
            message: 'Sorry, you cannot watch this channel from your country or region.',
            errorCode: 403,
          });
        } else {
          response.send({
            type: entity.type,
            originId: entity.originId._id,
            url: entity.url,
            data: entity.originId,
            geoBlocked,
          });
        }
      } else {
        response.send({ type: entity.type, originId: entity.originId._id, url: entity.url, data: entity.originId });
      }
    } catch (error) {
      next(error);
    }
  };
}

export default EntityController;
