import { NextFunction, Request, Response } from 'express';

import { AntmediaFileDto, AssetFileDto, FileDto } from '_app/dtos';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';

import { AdminBaseController } from './adminBase.controller';

class UploadController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.UPLOAD);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/`, adminAuthMiddleware(), validationMiddleware(FileDto), this.createPresignedUrl);
    this.router.post(
      `${this.path}/assets`,
      adminAuthMiddleware(),
      validationMiddleware(AssetFileDto),
      this.createAssetPresignedS3Url,
    );
    this.router.post(
      `${this.path}/antmedia`,
      adminAuthMiddleware(),
      validationMiddleware(AntmediaFileDto),
      this.createAntmediaPresignedS3Url,
    );
    this.router.post(
      `${this.path}/linear`,
      adminAuthMiddleware(),
      validationMiddleware(AntmediaFileDto),
      this.createLinearPresignedS3Url,
    );
    this.router.post(
      `${this.path}/vod`,
      adminAuthMiddleware(),
      validationMiddleware(AntmediaFileDto),
      this.createVodPresignedS3Url,
    );
  }

  private createPresignedUrl = async (request: Request, response: Response, next: NextFunction) => {
    const fileData: FileDto = request.body;
    try {
      const data = await this._awsService.createPresignedS3Url(fileData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createAssetPresignedS3Url = async (request: Request, response: Response, next: NextFunction) => {
    const fileData: AssetFileDto = request.body;
    try {
      const data = await this._awsService.createAssetPresignedS3Url(fileData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createAntmediaPresignedS3Url = async (request: Request, response: Response, next: NextFunction) => {
    const fileData: AssetFileDto = request.body;
    try {
      const data = await this._awsService.createAntmediaPresignedS3Url(fileData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createLinearPresignedS3Url = async (request: Request, response: Response, next: NextFunction) => {
    const fileData: AssetFileDto = request.body;
    try {
      const data = await this._awsService.createLinearPresignedS3Url(fileData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createVodPresignedS3Url = async (request: Request, response: Response, next: NextFunction) => {
    const fileData: AssetFileDto = request.body;
    try {
      const data = await this._awsService.createVodPresignedS3Url(fileData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default UploadController;
