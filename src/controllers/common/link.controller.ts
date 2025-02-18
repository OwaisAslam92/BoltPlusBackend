import { NextFunction, Request, Response } from 'express';

import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';

export class LinkController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/link', loggerFactory.getNamedLogger('link-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/:linkId`, this.getLinkMeta);
  }

  private getLinkMeta = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const linkId = request?.params?.linkId as string;
      const data = await this._linkService.getLinkDetails(linkId);
      if (!data) {
        throw new NotFoundException('Link');
      }
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}
