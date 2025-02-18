import { NextFunction, Request, Response } from 'express';

import { MFATokenDto } from '_app/dtos';
import { MFA_TYPE } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User, UserSecret } from '_app/interfaces';
import { authMiddleware, mfaMiddleware, validationMiddleware } from '_app/middlewares';

export class MFAController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/auth/mfa', loggerFactory.getNamedLogger('mfa-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/app/generate`, authMiddleware(), this.generateAuthAppQRCode);
    this.router.post(
      `${this.path}/app/verify`,
      validationMiddleware(MFATokenDto),
      authMiddleware(),
      this.verifyAuthAppToken,
    );
    this.router.post(
      `${this.path}/app/validate`,
      validationMiddleware(MFATokenDto),
      mfaMiddleware(),
      this.validateAuthAppToken,
    );
    this.router.post(`${this.path}/app/remove`, authMiddleware(), this.removeAuthAppVerify);
  }

  private generateAuthAppQRCode = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      if (user.otpEnabled) {
        return next(new HttpException(400, "You've already enabled two step verification"));
      }

      const qrcode = await this._mfaService.createUserSecret(user, MFA_TYPE.AUTH_APP);
      response.send({ qrcode });
    } catch (error) {
      next(error);
    }
  };

  private verifyAuthAppToken = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      if (user.otpEnabled) {
        return next(new HttpException(400, "You've already enabled two step verification"));
      }

      const { token } = request.body as MFATokenDto;
      const verified = await this._mfaService.verifyAuthAppToken(user, token);
      if (verified) {
        response.send({
          token: this._authenticationService.createToken({ user, otpVerified: true }).token,
          backupCode: (verified as UserSecret)?.backupCode,
        });
      } else {
        next(new HttpException(400, 'Incorrect verification code. Try again.'));
      }
    } catch (error) {
      next(new HttpException(400, 'Incorrect verification code. Try again.'));
    }
  };

  private validateAuthAppToken = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const user = request.user as User;
    try {
      const { token } = request.body as MFATokenDto;
      const verified = await this._mfaService.validateAuthAppToken(user, token);
      if (verified) {
        const currentUser = await this._userService.getUserByEmail(user.email);
        const { token } = this._authenticationService.createToken({ user, otpVerified: true });
        response.send({ user: currentUser, token: token });
      } else {
        next(new HttpException(400, 'Incorrect verification code. Try again.'));
      }
    } catch (error) {
      next(new HttpException(400, 'Incorrect verification code. Try again.'));
    }
  };

  private removeAuthAppVerify = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const user = request.user as User;
    try {
      await this._mfaService.removeAuthAppVerify(user);
      response.status(204).send();
    } catch (error) {
      next(new HttpException(500, 'Failed to remove two step verification. Try again.'));
    }
  };
}
