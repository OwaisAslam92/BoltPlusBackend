import appleSignin, { AppleIdTokenType } from 'apple-signin-auth';
import * as bcrypt from 'bcrypt';
import { FirebaseScrypt } from 'firebase-scrypt';
import { OAuth2Client, TokenPayload } from 'google-auth-library';
import * as jwt from 'jsonwebtoken';
import * as moment from 'moment';
import mongoose from 'mongoose';

import { BOLT_APPS, Env, GOOGLE_CONFIG } from '_app/config';
import { CreateAdminUserDto, CreateUserDto, StreamProfileDto } from '_app/dtos';
import { AUTH_STATUS, PRODUCTS } from '_app/enums';
import { AlreadyExistsException, UserAlreadyExistsException } from '_app/exceptions';
import { AdminUser, DataStoredInToken, TokenData, User } from '_app/interfaces';
import {
  adminUserModel,
  boltIdModel,
  tvAuthTokenModel,
  userModel,
  userProductModel,
  userProfileModel,
} from '_app/models';
import { generateRandomString } from '_app/utils';

import { UserService } from './user.service';

const GoogleClient = new OAuth2Client(GOOGLE_CONFIG.WEB_CLIENT_ID);

export class AuthenticationService {
  public adminUser = adminUserModel;
  public user = userModel;
  public userProfile = userProfileModel;
  public boltId = boltIdModel;
  public userProduct = userProductModel;
  public tvAuthToken = tvAuthTokenModel;
  private userService = UserService.getInstance();

  static _sharedInstance: AuthenticationService = null;

  static getInstance() {
    if (!AuthenticationService._sharedInstance) {
      AuthenticationService._sharedInstance = new AuthenticationService();
    }
    return AuthenticationService._sharedInstance;
  }

  public async adminRegister(userData: CreateAdminUserDto) {
    if (await this.adminUser.findOne({ email: userData.email })) {
      throw new UserAlreadyExistsException(userData.email, true);
    }
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const user = await this.adminUser.create({
      ...userData,
      password: hashedPassword,
    });
    const tokenData = this.createToken({ user, isAdmin: true });
    const cookie = this.createCookie(tokenData);
    return {
      cookie,
      token: tokenData.token,
      user,
    };
  }

  public async register(userData: CreateUserDto, country: string) {
    const emailRegExp = new RegExp(`^${userData.email}$`, 'gi');
    if (await this.user.findOne({ email: { $regex: emailRegExp } })) {
      throw new UserAlreadyExistsException(userData.email, false);
    }
    if (await this.userService.checkBoltId(userData.username?.toLowerCase())) {
      throw new AlreadyExistsException(`Username "${userData.username}" already exists`);
    }
    const hash_config = {
      signerKey: Env.FIREBASE_AUTH_SIGNER_KEY,
      saltSeparator: Env.FIREBASE_AUTH_SALT_SEPARTOR,
      rounds: 8,
      memCost: 14,
    };
    const scrypt = new FirebaseScrypt(hash_config);
    const hashedPassword = await scrypt.hash(userData.password, Env.FIREBASE_AUTH_SALT_SEPARTOR);
    delete userData.password;

    const user = await this.user.create({
      email: userData.email,
      emailVerified: false,
      firstName: userData.firstName,
      lastName: userData.lastName,
      passwordHash: hashedPassword,
      username: userData.username,
      createdAt: moment().unix() * 1000,
      salt: Env.FIREBASE_AUTH_SALT_SEPARTOR,
      country,
      agreedTos: true,
      agreedPolicy: true,
    });
    const profile = await this.userProfile.create({
      user: user.id,
      language: 'en',
      gender: userData.gender,
    });
    await this.userService.createStreamProfile(user, {} as StreamProfileDto);
    await this.user.findByIdAndUpdate(user.id, { profile: new mongoose.Types.ObjectId(profile.id) });
    await this.boltId.findOneAndUpdate(
      { type: 'user', originId: user.id },
      { url: user.username, type: 'user', originId: user.id },
      { upsert: true },
    );
    const product = await this.userProduct.create({
      user: user.id,
      product: userData.product,
    });
    user.products = [product];
    const tokenData = this.createToken({ user });
    const cookie = this.createCookie(tokenData);
    const newUser = await this.user.findOne({ email: userData.email });
    return {
      cookie,
      token: tokenData.token,
      user: newUser,
    };
  }

  public async registerGoogleUser(googleUser: TokenPayload, boltProduct: PRODUCTS, country: string) {
    if (await this.user.findOne({ email: googleUser.email })) {
      throw new UserAlreadyExistsException(googleUser.email, false);
    }

    const user = await this.user.create({
      email: googleUser.email,
      firstName: googleUser.given_name,
      lastName: googleUser.family_name,
      photoUrl: googleUser.picture,
      emailVerified: true,
      createdAt: moment().unix() * 1000,
      username: `${BOLT_APPS.TEMP_USERNAME_PREFIX}${Date.now()}`, // assign temp unique username due to database index
      providers: [
        {
          providerId: 'google.com',
          rawId: googleUser.sub,
          email: googleUser.email,
          displayName: googleUser.name,
          photoUrl: googleUser.picture,
        },
      ],
      country,
    });

    const profile = await this.userProfile.create({
      user: user.id,
      language: 'en',
    });
    await this.userService.createStreamProfile(user, {} as StreamProfileDto);
    await this.user.findByIdAndUpdate(user.id, { profile: new mongoose.Types.ObjectId(profile.id) });

    const tokenData = this.createRegisterToken(user);
    const newUser = await this.user.findOne({ email: googleUser.email });
    return {
      registerToken: tokenData.token,
      user: newUser,
    };
  }

  public async registerAppleUser(appleUser: AppleIdTokenType, boltProduct: PRODUCTS, country: string) {
    if (await this.user.findOne({ email: appleUser.email })) {
      throw new UserAlreadyExistsException(appleUser.email, false);
    }

    const user = await this.user.create({
      email: appleUser.email,
      emailVerified: appleUser.email_verified,
      createdAt: moment().unix() * 1000,
      username: `${BOLT_APPS.TEMP_USERNAME_PREFIX}${Date.now()}`, // assign temp unique username due to database index
      providers: [
        {
          providerId: 'apple.com',
          rawId: appleUser.sub,
          email: appleUser.email,
        },
      ],
      country,
    });

    const profile = await this.userProfile.create({
      user: user.id,
      language: 'en',
    });
    await this.userService.createStreamProfile(user, {} as StreamProfileDto);
    await this.user.findByIdAndUpdate(user.id, { profile: new mongoose.Types.ObjectId(profile.id) });

    const tokenData = this.createRegisterToken(user);
    const newUser = await this.user.findOne({ email: appleUser.email });
    return {
      registerToken: tokenData.token,
      user: newUser,
    };
  }

  public async googleAuth(token: string) {
    return await GoogleClient.verifyIdToken({ idToken: token });
  }

  public async appleAuth(token: string) {
    return await appleSignin.verifyIdToken(token);
  }

  public createCookie(tokenData: TokenData) {
    return `Authorization=${tokenData.token}; HttpOnly; Max-Age=${tokenData.expiresIn}`;
  }

  public createToken(payload: { user: User | AdminUser; isAdmin?: boolean; otpVerified?: boolean }): TokenData {
    const { user, isAdmin = false, otpVerified = false } = payload;
    const expiresIn = !otpVerified ? 60 * 60 * 24 * 30 * 6 : 60 * 60 * 24 * 7; // 6 month vs 7 days
    const secret = Env.JWT_SECRET;
    const dataStoredInToken: DataStoredInToken = {
      _id: user._id,
      isRegisterToken: false,
      isAdmin,
      otpVerified,
    };
    if (!isAdmin) {
      const products = (user as User).products;
      dataStoredInToken.products = products ? products.map((product) => product.product) : [];
    }
    return {
      expiresIn,
      token: jwt.sign(dataStoredInToken, secret, { expiresIn }),
    };
  }

  public createRegisterToken(user: User): TokenData {
    const expiresIn = 60 * 60 * 24; // 1 day
    const secret = Env.JWT_SECRET;
    const dataStoredInToken: DataStoredInToken = {
      _id: user._id,
      isRegisterToken: true,
    };
    return {
      expiresIn,
      token: jwt.sign(dataStoredInToken, secret, { expiresIn }),
    };
  }

  public async parseTvAuthToken(token: string) {
    const verificationResponse = jwt.verify(token, Env.JWT_SECRET) as DataStoredInToken;
    return await userModel.findById(verificationResponse._id);
  }

  public async createTvAuthToken(identity: string) {
    const nonce = generateRandomString(32);
    await this.tvAuthToken.updateOne(
      { identity },
      { identity, nonce, status: AUTH_STATUS.INITIALIZED },
      { upsert: true },
    );
    return { token: nonce };
  }

  public async updateTvAuthToken(identity: string, token: string) {
    return await this.tvAuthToken.findOneAndUpdate({ identity }, { token, status: AUTH_STATUS.VERIFIED });
  }

  public async getTvAuthToken(nonce: string, status: string) {
    return await this.tvAuthToken.findOne({ nonce, status });
  }
}
