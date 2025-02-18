import { NextFunction, Request, Response } from 'express';

import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { nftProfileModel } from '_app/models';

class TestController extends Controller {
  nftProfile = nftProfileModel;
  constructor(loggerFactory: LoggerFactory) {
    super('/test', loggerFactory.getNamedLogger('test-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/sampleGet`, this.sendGet);
    this.router.post(`${this.path}/samplePost`, this.sendPost);
  }

  private sendGet = async (request: Request, response: Response, next: NextFunction) => {
    try {
      console.log('GET ---- test controller -----');
      this.logger.debug({ data: 'test' });
      response.send({ success: true });
    } catch (error) {
      this.logger.error(error?.response?.data);
      console.log(error?.response?.data);
      next(error);
    }
  };

  private sendPost = async (request: Request, response: Response, next: NextFunction) => {
    try {
      response.send({});
    } catch (error) {
      next(error);
    }
  };
}

export default TestController;
