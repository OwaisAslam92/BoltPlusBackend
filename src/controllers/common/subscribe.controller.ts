import { NextFunction, Request, Response } from 'express';

import { SubscribeDto } from '_app/dtos/subscribe.dto';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { validationMiddleware } from '_app/middlewares';

class SubscribeController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/subscribe', loggerFactory.getNamedLogger('subscribe-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/`, validationMiddleware(SubscribeDto), this.subscribe);
  }

  private subscribe = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { email }: SubscribeDto = request.body;
      const subscriber = await this._subscribeService.createSubscriber(email);
      response.send(subscriber);
    } catch (error) {
      next(error);
    }
  };
}

export default SubscribeController;
