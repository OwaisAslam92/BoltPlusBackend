import { NextFunction, Request, Response } from 'express';

import { FeedFileDto, ProfileFileDto } from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { authMiddleware, validationMiddleware } from '_app/middlewares';

class UploadController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/upload', loggerFactory.getNamedLogger('upload-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(
      `${this.path}/common`,
      validationMiddleware(FeedFileDto),
      authMiddleware(),
      this.createCommonPresignedS3Url,
    );
    this.router.post(
      `${this.path}/feed`,
      validationMiddleware(FeedFileDto),
      authMiddleware(),
      this.createFeedPresignedS3Url,
    );
    this.router.post(
      `${this.path}/profile`,
      validationMiddleware(ProfileFileDto),
      authMiddleware(),
      this.createProfilePresignedS3Url,
    );
  }

  private createCommonPresignedS3Url = async (request: Request, response: Response, next: NextFunction) => {
    const fileData: FeedFileDto = request.body;
    try {
      const data = await this._awsService.createBoltplusPresignedS3Url(fileData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createFeedPresignedS3Url = async (request: Request, response: Response, next: NextFunction) => {
    const fileData: FeedFileDto = request.body;
    try {
      const data = await this._awsService.createFeedPresignedS3Url(fileData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createProfilePresignedS3Url = async (request: Request, response: Response, next: NextFunction) => {
    const fileData: ProfileFileDto = request.body;
    try {
      const data = await this._awsService.createProfilePresignedS3Url(fileData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default UploadController;
