import * as bcrypt from 'bcrypt';
import { NextFunction, Request, Response } from 'express';
import { FirebaseScrypt } from 'firebase-scrypt';

import { BOLT_APPS, Env, MFA_TOKEN_EXPIRE } from '_app/config';
import {
  AppleLoginDto,
  CreateAdminUserDto,
  CreateUserDto,
  EmailCheckDto,
  EmailVerifyTokenDto,
  GoogleLoginDto,
  LogInDto,
  ResetPasswordTokenDto,
  TvIdentityDto,
  TvTokenDto,
  UserNameCheckDto,
  UserOnboardingDto,
  WalletLoginDto,
} from '_app/dtos';
import { AUTH_STATUS, BoltProvider, BoltWallet, ErrorCode, MFA_TYPE, PRODUCTS } from '_app/enums';
import { HttpException, NotFoundException, WrongCredentialsException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, TokenData, TvAuthToken, User } from '_app/interfaces';
import { authMiddleware, rateLimitMiddleware, validationMiddleware, walletTypeValidator } from '_app/middlewares';
import onboardingMiddleware from '_app/middlewares/onboarding.middleware';
import { getSocketConnection } from '_app/socket';
import {
  generateRandomString,
  getIpAddress,
  getIpAddressInfo,
  getSignatureMessage,
  parseVerificationToken,
  verifySignature,
} from '_app/utils';

class AuthenticationController extends Controller {
  // private rateLimit = rateLimitMiddleware({ limit: 200, windowMs: 60 * 60 * 1000 * 24 });
  constructor(loggerFactory: LoggerFactory) {
    super('/auth', loggerFactory.getNamedLogger('auth-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // this.router.post(`${this.path}/admin/register`, validationMiddleware(CreateAdminUserDto), this.adminRegistration);
    this.router.post(`${this.path}/admin/login`, validationMiddleware(LogInDto), this.adminLoggingIn);
    this.router.post(`${this.path}/register`, validationMiddleware(CreateUserDto), this.registration);
    this.router.post(`${this.path}/login`, validationMiddleware(LogInDto), this.login);
    this.router.post(`${this.path}/emailCheck`, validationMiddleware(EmailCheckDto), this.emailCheck);
    this.router.post(
      `${this.path}/sendVerificationEmail`,
      validationMiddleware(EmailCheckDto),
      this.sendVerificationEmail,
    );
    this.router.post(`${this.path}/verifyEmail`, validationMiddleware(EmailVerifyTokenDto), this.verifyEmail);
    this.router.post(
      `${this.path}/userNameCheck`,
      validationMiddleware(UserNameCheckDto),
      authMiddleware({ skipAuthorization: true }),
      this.userNameCheck,
    );
    this.router.post(
      `${this.path}/emailExistCheck`,
      validationMiddleware(EmailCheckDto),
      authMiddleware({ skipAuthorization: true }),
      this.emailExistCheck,
    );
    this.router.post(`${this.path}/google`, validationMiddleware(GoogleLoginDto), this.googleLogin);
    this.router.post(`${this.path}/apple`, validationMiddleware(AppleLoginDto), this.appleLogin);
    this.router.post(`${this.path}/wallet`, validationMiddleware(WalletLoginDto), this.walletLogin);
    this.router.get(
      `${this.path}/wallet/:wallet_address/nonce/:wallet_type`,
      walletTypeValidator(),
      this.getWalletNonce,
    );
    this.router.post(`${this.path}/logout`, this.loggingOut);
    this.router.post(
      `${this.path}/sendResetPasswordEmail`,
      validationMiddleware(EmailCheckDto),
      this.sendResetPasswordEmail,
    );
    this.router.post(`${this.path}/resetPassword`, validationMiddleware(ResetPasswordTokenDto), this.resetPassword);
    this.router.post(
      `${this.path}/onboarding`,
      onboardingMiddleware(),
      validationMiddleware(UserOnboardingDto),
      this.completeOnboarding,
    );
    this.router.post(`${this.path}/requestTvAuthToken`, validationMiddleware(TvIdentityDto), this.requestTvAuthToken);
    this.router.post(`${this.path}/verifyTv`, authMiddleware(), validationMiddleware(TvTokenDto), this.verifyTv);
    this.router.post(`${this.path}/tv`, validationMiddleware(TvTokenDto), this.tvLogin);
  }

  private adminRegistration = async (request: Request, response: Response, next: NextFunction) => {
    const userData: CreateAdminUserDto = request.body;
    try {
      const { cookie, user, token } = await this._authenticationService.adminRegister(userData);
      response.setHeader('Set-Cookie', [cookie]);
      response.send({ user: user, token });
    } catch (error) {
      next(error);
    }
  };

  private adminLoggingIn = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const logInData: LogInDto = request.body;
      const user = await this._userService.getUserByEmail(logInData.email, true);
      if (user) {
        const isPasswordMatching = await bcrypt.compare(
          logInData.password,
          user.get('password', null, { getters: false }),
        );
        if (isPasswordMatching) {
          const tokenData = this._authenticationService.createToken({ user, isAdmin: true });
          response.setHeader('Set-Cookie', [this.createCookie(tokenData)]);
          response.send({ user, token: tokenData.token });
        } else {
          next(new WrongCredentialsException());
        }
      } else {
        next(new WrongCredentialsException());
      }
    } catch (error) {
      this.logger.error(error);
      next(new WrongCredentialsException());
    }
  };

  private registration = async (request: Request, response: Response, next: NextFunction) => {
    const userData: CreateUserDto = request.body;
    try {
      const countryInfo = await getIpAddressInfo(getIpAddress(request));
      const { user, token } = await this._authenticationService.register(userData, countryInfo?.code);
      await this._userService.sendEmailVerification(user);
      response.send({ user: user, token });
    } catch (error) {
      next(error);
    }
  };

  private emailCheck = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const logInData: EmailCheckDto = request.body;
      const user = (await this._userService.getUserByEmail(logInData.email)) as User;
      if (user) {
        const isSocialUser = user.providers && user.providers?.length > 0;
        if (isSocialUser) {
          next(
            new HttpException(
              400,
              'Please ensure you are logging in with the same method as you signed up (Google, Apple, Email)',
            ),
          );
        } else {
          response.send({ exists: true });
        }
      } else {
        response.send({ exists: false });
      }
    } catch (error) {
      this.logger.error(error);
      next(error);
    }
  };

  private emailExistCheck = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const logInData: EmailCheckDto = request.body;
      const user = (await this._userService.getUserByEmail(logInData.email)) as User;
      if (user) {
        response.send({ exists: true });
      } else {
        response.send({ exists: false });
      }
    } catch (error) {
      this.logger.error(error);
      next(error);
    }
  };

  private sendVerificationEmail = async (request: Request, response: Response, next: NextFunction) => {
    const { email }: EmailCheckDto = request.body;
    try {
      const user = (await this._userService.getUserByEmail(email)) as User;
      await this._userService.sendEmailVerification(user);
      response.send({ success: true });
    } catch (error) {
      this.logger.error(error);
      next(new NotFoundException('User'));
    }
  };

  private verifyEmail = async (request: Request, response: Response, next: NextFunction) => {
    const { token }: EmailVerifyTokenDto = request.body;
    try {
      await this._userService.verifyUserEmail(token);
      response.send({ success: true });
    } catch (error) {
      this.logger.error(error);
      next(new HttpException(404, "Verification link doesn't exist or expired."));
    }
  };

  private userNameCheck = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { username }: UserNameCheckDto = request.body;
      const user = request.user as User;
      const profile = await this._userService.checkBoltId(username, user?._id?.toString());
      if (profile) {
        response.send({ exists: true });
      } else {
        response.send({ exists: false });
      }
    } catch (error) {
      next(error);
    }
  };

  private googleLogin = async (request: Request, response: Response, next: NextFunction) => {
    const { token }: GoogleLoginDto = request.body;
    try {
      const googleUser = await this._authenticationService.googleAuth(token);
      const { email } = googleUser.getPayload();
      const user = (await this._userService.getUserByEmail(email)) as User;

      if (user?.suspended) {
        next(new HttpException(401, 'Account suspended.'));
        return;
      }

      if (user) {
        if (!user.username || user.username.startsWith(BOLT_APPS.TEMP_USERNAME_PREFIX)) {
          // user needs onboarding
          const tokenData = this._authenticationService.createRegisterToken(user);
          user.username = undefined;
          response.send({ user, registerToken: tokenData.token });
          return;
        }
        if (user && user.providers?.map(({ providerId }) => providerId)?.includes(BoltProvider.GOOGLE)) {
          const tokenData = this._authenticationService.createToken({ user });
          response.send({ user, token: tokenData.token });
        } else {
          next(
            new HttpException(
              400,
              'Please ensure you are logging in with the same method as you signed up (Google, Apple, Email)',
            ),
          );
        }
      } else {
        const countryInfo = await getIpAddressInfo(getIpAddress(request));
        const { user, registerToken } = await this._authenticationService.registerGoogleUser(
          googleUser.getPayload(),
          PRODUCTS.BOLT_PLUS,
          countryInfo?.code,
        );
        this._mailerLiteService.addSubscriberToMailerLite(user);
        user.username = undefined;
        response.send({ user: user, registerToken });
      }
    } catch (error) {
      this.logger.error(error);
      next(new HttpException(400, 'Token is expired. Please try again later.'));
    }
  };

  private getWalletNonce = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const wallet_address = request.params.wallet_address;
      const wallet_type = request.params.wallet_type as BoltWallet;
      const nonce = generateRandomString(32);
      const user = await this._userService.getUserByWallet(wallet_address, wallet_type, nonce);
      if (user) {
        response.send({ msg: getSignatureMessage(wallet_address, nonce) });
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      next(error);
    }
  };

  private walletLogin = async (request: Request, response: Response, next: NextFunction) => {
    const { walletAddress, signature, wallet }: WalletLoginDto = request.body;

    try {
      const user = await this._userService.getUserByWallet(walletAddress, wallet);

      if (user?.suspended) {
        next(new HttpException(401, 'Account suspended.'));
        return;
      }

      if (user) {
        const walletProvider = user.providers?.find((item) => item.walletAddress === walletAddress);
        const signedAddress = verifySignature(walletAddress, walletProvider?.nonce, signature);
        if (signedAddress?.toLowerCase() === walletProvider.walletAddress?.toLowerCase()) {
          const tokenData = this._authenticationService.createToken({ user });
          response.send({ user, token: tokenData.token });
        } else {
          next(new HttpException(404, 'Invalid request.'));
        }
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      this.logger.error(error);
      next(new NotFoundException('User'));
    }
  };

  private appleLogin = async (request: Request, response: Response, next: NextFunction) => {
    const { token }: AppleLoginDto = request.body;
    try {
      const appleUser = await this._authenticationService.appleAuth(token);
      const { email } = appleUser;
      const user = (await this._userService.getUserByEmail(email)) as User;

      if (user?.suspended) {
        next(new HttpException(401, 'Account suspended.'));
        return;
      }

      if (user) {
        if (!user.username || user.username?.startsWith(BOLT_APPS.TEMP_USERNAME_PREFIX)) {
          // user needs onboarding
          const tokenData = this._authenticationService.createRegisterToken(user);
          user.username = undefined;
          response.send({ user, registerToken: tokenData.token });
          return;
        }
        if (
          user &&
          user.providers &&
          user.providers?.map(({ providerId }) => providerId)?.includes(BoltProvider.APPLE)
        ) {
          const tokenData = this._authenticationService.createToken({ user });
          response.send({ user, token: tokenData.token });
        } else {
          next(
            new HttpException(
              400,
              'Please ensure you are logging in with the same method as you signed up (Google, Apple, Email)',
            ),
          );
        }
      } else {
        const countryInfo = await getIpAddressInfo(getIpAddress(request));
        const { user, registerToken } = await this._authenticationService.registerAppleUser(
          appleUser,
          PRODUCTS.BOLT_PLUS,
          countryInfo?.code,
        );
        this._mailerLiteService.addSubscriberToMailerLite(user);
        user.username = undefined;
        response.send({ user: user, registerToken: registerToken });
      }
    } catch (error) {
      this.logger.error(error);
      next(new HttpException(400, 'Token is expired. Please try again later.'));
    }
  };

  private login = async (request: Request, response: Response, next: NextFunction) => {
    const logInData: LogInDto = request.body;

    const user = await this._userService.getUserByEmail(logInData.email);

    if (user) {
      try {
        if ((user as User)?.suspended) {
          next(new HttpException(401, 'Account suspended.'));
          return;
        }

        const hash_config = {
          signerKey: Env.FIREBASE_AUTH_SIGNER_KEY,
          saltSeparator: Env.FIREBASE_AUTH_SALT_SEPARTOR,
          rounds: 8,
          memCost: 14,
        };
        const scrypt = new FirebaseScrypt(hash_config);

        const isPasswordMatching = await scrypt.verify(
          logInData.password,
          user.get('salt', null, { getters: false }) || Env.FIREBASE_AUTH_SALT_SEPARTOR,
          user.get('passwordHash', null, { getters: false }),
        );

        if (!isPasswordMatching) {
          next(new WrongCredentialsException());
          return;
        }

        if (user.get('otpEnabled')) {
          const tokenData = this._mfaService.createMFAToken({ user: user as User, type: MFA_TYPE.AUTH_APP });
          response.send({
            token: tokenData.token,
            errorCode: ErrorCode.MFA_TOKEN_REQUIRED,
            expiresIn: MFA_TOKEN_EXPIRE,
          });
          return;
        }

        const tokenData = this._authenticationService.createToken({ user });
        response.send({ user, token: tokenData.token });
      } catch (error) {
        this.logger.error(error);
        next(new WrongCredentialsException());
      }
    } else {
      next(new NotFoundException('User'));
    }
  };

  private sendResetPasswordEmail = async (request: Request, response: Response, next: NextFunction) => {
    const { email }: EmailCheckDto = request.body;
    try {
      const user = (await this._userService.getUserByEmail(email)) as User;
      if (user) {
        await this._userService.sendResetPasswordEmail(user);
        response.send({ success: true });
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      console.log(error);
      this.logger.error(error);
      next(new NotFoundException('User'));
    }
  };

  private resetPassword = async (request: Request, response: Response, next: NextFunction) => {
    const { email, token, password }: ResetPasswordTokenDto = request.body;
    try {
      const user = (await this._userService.getUserByEmail(email)) as User;
      if (user) {
        await this._userService.resetPassword(token, password);
        response.send({ success: true });
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      this.logger.error(error);
      next(new NotFoundException('Invalid link or expired.'));
    }
  };

  private completeOnboarding = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const data: UserOnboardingDto = request.body;
    try {
      const { user, token } = await this._userService.completeOnboarding(request.user._id, data);
      response.send({ user, token });
    } catch (error) {
      this.logger.error(error);
      next(new HttpException(404, 'Something went wrong, Please try again later.'));
    }
  };

  private loggingOut = (request: Request, response: Response) => {
    response.setHeader('Set-Cookie', ['Authorization=;Max-age=0']);
    response.send(200);
  };

  private createCookie(tokenData: TokenData) {
    return `Authorization=${tokenData.token}; HttpOnly; Max-Age=${tokenData.expiresIn}`;
  }

  private requestTvAuthToken = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { identity }: TvIdentityDto = request.body;
      const data = await this._authenticationService.createTvAuthToken(identity);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private verifyTv = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { token }: TvTokenDto = request.body;
      const tvAuthToken = (await this._authenticationService.getTvAuthToken(
        token,
        AUTH_STATUS.INITIALIZED,
      )) as TvAuthToken;
      const tokenData = this._authenticationService.createToken({ user: currentUser });
      if (tvAuthToken) {
        await this._authenticationService.updateTvAuthToken(tvAuthToken.identity, tokenData.token);
        getSocketConnection().sendEvent('tv', 'login', {});
      }
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private tvLogin = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { token }: TvTokenDto = request.body;
      const tvAuthToken = await this._authenticationService.getTvAuthToken(token, AUTH_STATUS.VERIFIED);
      const user = await this._authenticationService.parseTvAuthToken(tvAuthToken?.token);

      if (user?.suspended) {
        throw new HttpException(401, 'Account suspended.');
      }

      if (tvAuthToken && user) {
        response.send({ user, token: tvAuthToken.token });
      } else {
        throw new HttpException(400, "QR Code didn't verify yet.");
      }
    } catch (error) {
      next(error);
    }
  };
}

export default AuthenticationController;
