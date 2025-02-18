import { NextFunction, Request, Response, raw } from 'express';

import { AntmediaWebhookDto, AwsIvsDto, AwsS3Dto, BinanceWebhookDto, StripeWebhookDto } from '_app/dtos';
import { ANTMEDIA_WEBHOOK_ACTION, AWS_SERVICES } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { apiTokenMiddleware, binanceWebhookMiddleware, stripeWebhookMiddleware } from '_app/middlewares';
import { BoltLogger } from '_app/utils';

class WebhookController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/webhooks', loggerFactory.getNamedLogger('webhook-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/binancepay`, binanceWebhookMiddleware(), this.handleBinanceWebhook);
    this.router.post(`${this.path}/antmedia/:appName`, this.handleAntmediaWebhook);
    this.router.post(`${this.path}/stripe`, stripeWebhookMiddleware(), this.handleStripeWebhook);
    this.router.post(`${this.path}/aws/:serviceName/:option`, apiTokenMiddleware(), this.handleAwsWebhook);
  }

  private handleBinanceWebhook = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const body = request.body;
      const headers = request.headers;
      const binanceWebhookData: BinanceWebhookDto = body;
      BoltLogger.getNamedLogger('binance-webhook').debug({ headers, body });
      const error = await this._binanceService.updateStatus(binanceWebhookData, headers);
      if (error) {
        response.send({ returnCode: 'FAIL', returnMessage: error });
      } else {
        response.send({ returnCode: 'SUCCESS', returnMessage: null });
      }
    } catch (error) {
      response.send({ returnCode: 'FAIL', returnMessage: error });
      this.logger.error(error);
    }
  };

  private handleAntmediaWebhook = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const appName = request.params.appName;
      const body = request.body;
      const headers = request.headers;
      const antmediaWebhookData: AntmediaWebhookDto = body;
      BoltLogger.getNamedLogger('antmedia-webhook').debug({ headers, body });
      await this._antmediaService.updateChannelStatusByWebhook(appName, antmediaWebhookData, headers);
      response.status(204).send();
    } catch (error) {
      this.logger.error(error);
      next(error);
    }
  };

  private handleStripeWebhook = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const body = request.body;
      const headers = request.headers;
      const stripeWebhookData: StripeWebhookDto = body;
      BoltLogger.getNamedLogger('stripe-webhook').debug({ body });
      await this._stripeService.updateStatus(stripeWebhookData, headers);
      response.send({ received: true });
    } catch (error) {
      this.logger.error(error);
      response.status(400).send(`Webhook Error: ${error}`);
    }
  };

  private handleAwsWebhook = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const body = request.body;
      const headers = request.headers;
      switch (request.params.serviceName) {
        case AWS_SERVICES.S3:
          const option = request.params.option;
          const awsS3Data: AwsS3Dto = body;
          this._awsService.handleAwsS3Webhook(option, awsS3Data, headers);
          response.send({ received: true });
          break;

        case AWS_SERVICES.IVS:
          const awsIvsData: AwsIvsDto = body;
          this._awsService.handleAwsIvsWebhook(awsIvsData, headers);
          response.send({ received: true });
          break;

        default:
          break;
      }
    } catch (error) {
      this.logger.error(error);
      response.status(400).send(`Webhook Error: ${error}`);
    }
  };
}

export default WebhookController;
