import * as crypto from 'crypto';
import { NextFunction, RequestHandler, Response } from 'express';

import { Env } from '_app/config';
import { HttpException } from '_app/exceptions';
import { RequestWithTrackInfo } from '_app/interfaces';
import { BinanceService } from '_app/services';
import { BoltLogger } from '_app/utils';

interface BinanceWebhookMiddlewareParams {}

export function binanceWebhookMiddleware<T>(_: BinanceWebhookMiddlewareParams = undefined): RequestHandler {
  return async (request: RequestWithTrackInfo, response: Response, next: NextFunction) => {
    try {
      // validate binance webhook only production mode
      if (!Env.IS_PROD) {
        next();
        return;
      }

      const binanceService = BinanceService.getInstance();
      const sign = (request.headers['binancepay-signature'] as string) || 'test';
      const nonce = request.headers['binancepay-nonce'] as string;
      const sn = request.headers['binancepay-certificate-sn'] as string;
      const timestamp = request.headers['binancepay-timestamp'] as string;
      const body = (request as any).rawBody;

      const payload = timestamp + '\n' + nonce + '\n' + body + '\n';
      const signature = Buffer.from(sign, 'base64');

      let certificates = binanceService.getCeritifcates();
      if (!certificates) {
        certificates = {};
        const certs = await binanceService.getPublicKey();
        if (certs?.status != 'SUCCESS') {
          BoltLogger.getNamedLogger('binance-webhook-middelware').debug({
            message: "Binance Pay Merchant API couldn't get Certificates",
            request,
          });
          // next(new Error("Binance Pay Merchant API couldn't get Certificates"));
          // return;
        }
        for (const cert of certs?.data) {
          certificates[cert.certSerial] = crypto.createPublicKey(cert.certPublic);
        }
        binanceService.setCertificates(certificates);
      }

      const cert = certificates[sn] || 'test';
      if (!certificates[sn]) {
        BoltLogger.getNamedLogger('binance-webhook-middelware').debug({
          message: "Can't find Binance cert with SN: " + sn,
          request,
        });
      }

      const v = crypto.createVerify('RSA-SHA256');
      v.update(payload);
      const verifyResult = v.verify(cert, signature);

      if (!verifyResult) {
        next(new HttpException(401, 'Invalid signature.'));
        return;
      }

      next();
    } catch (error) {
      BoltLogger.getNamedLogger('binance-webhook-middleware').debug({ error, request });
      next(error);
    }
  };
}
