import { NextFunction, Response } from 'express';

import { BOLT_HEADERS } from '_app/config';
import { BinanceGetQuoteDto, BinancePayoutDto, MFATokenDto } from '_app/dtos';
import { ErrorCode, MFA_TYPE } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware, validationMiddleware, withdrawMiddleware } from '_app/middlewares';

export class WithdrawController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/withdraw', loggerFactory.getNamedLogger('withdraw-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/generateAuth`, authMiddleware(), this.generateAuth);
    this.router.post(
      `${this.path}/validateAuth`,
      validationMiddleware(MFATokenDto),
      authMiddleware(),
      this.validateAuth,
    );
    this.router.post(`${this.path}/verifyToken`, validationMiddleware(MFATokenDto), authMiddleware(), this.verifyToken);
    this.router.post(
      `${this.path}/binance`,
      authMiddleware(),
      withdrawMiddleware(),
      validationMiddleware(BinancePayoutDto),
      this.withdrawBinance,
    );
    this.router.post(
      `${this.path}/binance/getQuote`,
      authMiddleware(),
      validationMiddleware(BinanceGetQuoteDto),
      this.getBinanceQuote,
    );
  }

  private generateAuth = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      if (user.otpEnabled || user.secureWithdraw) {
        return next(new HttpException(400, "You've already enabled two step verification."));
      }

      const qrcode = await this._mfaService.createUserSecret(user, MFA_TYPE.AUTH_APP);
      response.send({ qrcode });
    } catch (error) {
      next(error);
    }
  };

  private validateAuth = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      if (user.otpEnabled || user.secureWithdraw) {
        return next(new HttpException(400, "You've already enabled two step verification"));
      }

      const { token } = request.body as MFATokenDto;
      const result = await this._withdrawService.validateWithdrawSecureToken(user, token);
      if (result) {
        response.send(result);
      } else {
        next(new HttpException(400, 'Incorrect verification code. Try again.'));
      }
    } catch (error) {
      next(new HttpException(400, 'Incorrect verification code. Try again.'));
    }
  };

  private verifyToken = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { token: code } = request.body as MFATokenDto;
      const user = request.user as User;
      if (!user.secureWithdraw) {
        return next(new HttpException(403, 'Please enable 2 step verification.', ErrorCode.MFA_NOT_ENABLED));
      }

      const verified = await this._withdrawService.verifyWithdrawSecureToken(user, code);
      if (!verified) {
        return next(new HttpException(400, 'Incorrect verification code. Try again.'));
      }
      const { token, expiresIn } = await this._withdrawService.createWithdrawToken({ user, type: MFA_TYPE.AUTH_APP });
      response.send({
        [BOLT_HEADERS.WITHDRAW]: token,
        expiresIn,
      });
    } catch (error) {
      next(new HttpException(400, 'Incorrect verification code. Try again.'));
    }
  };

  private withdrawBinance = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const binancePayoutData: BinancePayoutDto = request.body;
      const user = request.user as User;
      const { total } = await this._binanceService.getAvailableBalanceV2('user', user._id);
      this.logger.debug({ ...binancePayoutData, total });
      if (total >= binancePayoutData.transferAmount) {
        const data = await this._binanceService.createPayoutRequestV2(user._id, 'user', binancePayoutData);
        response.send(data);
      } else {
        throw new HttpException(400, 'Insufficient Balance');
      }
    } catch (error) {
      this.logger.error(error);
      next(error);
    }
  };
  private getBinanceQuote = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const data: BinanceGetQuoteDto = request.body;
      const res = await this._binanceService.getQuote(data);
      response.send(res);
    } catch (error) {
      this.logger.error(error);
      next(error);
    }
  };
}
