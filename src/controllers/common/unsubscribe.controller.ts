import { NextFunction, Request, Response } from 'express';

import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';

class UnsubscribeController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/unsubscribe', loggerFactory.getNamedLogger('unsubscribe-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/emailNotification`, this.unsubscribeEmail);
  }

  private unsubscribeEmail = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const token = (request.query as any).token;
      if (token) {
        await this._unsubscribeService.unsubscribeNotification(token);
        response.status(204).send();
      } else {
        next(new HttpException(404, 'Invalid token or expired.'));
      }
    } catch (error) {
      next(new HttpException(404, 'Invalid token or expired.'));
    }
  };
}

export default UnsubscribeController;
