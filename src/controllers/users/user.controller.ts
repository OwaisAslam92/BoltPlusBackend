import { NextFunction, Request, Response } from 'express';

import {
  StreamProfileDto,
  UpdateProfileDto,
  UserActivityDto,
  UserFollowDto,
  UserSearchTypeDto,
  UserSettingDto,
  WalletAddressDto,
  WalletConnectDto,
} from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import {
  adminAuthMiddleware,
  authMiddleware,
  queryIdValidator,
  queryMiddleware,
  validationMiddleware,
} from '_app/middlewares';
import { getPaginator } from '_app/utils';

class UserController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/users', loggerFactory.getNamedLogger('user-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, queryMiddleware(UserSearchTypeDto), adminAuthMiddleware(), this.getUsers);
    this.router.get(`${this.path}/me`, authMiddleware({ skipAuthorization: true }), this.getUser);
    this.router.get(`${this.path}/settings`, authMiddleware(), this.getUserSetting);
    this.router.get(`${this.path}/:id`, authMiddleware(), this.getUserProfile);
    this.router.post(
      `${this.path}/profile`,
      authMiddleware(),
      validationMiddleware(UpdateProfileDto),
      this.updateProfile,
    );
    this.router.post(
      `${this.path}/connectWallet`,
      authMiddleware(),
      validationMiddleware(WalletConnectDto),
      this.connectWallet,
    );
    this.router.post(
      `${this.path}/disconnectWallet`,
      authMiddleware(),
      validationMiddleware(WalletAddressDto),
      this.disconnectWallet,
    );
    this.router.delete(`${this.path}/`, authMiddleware(), this.deleteUser);
    this.router.get(`${this.path}/:id/feeds`, queryIdValidator('User'), authMiddleware(), this.getUserStreamFeeds);
    this.router.get(`${this.path}/:id/followers`, queryIdValidator('User'), authMiddleware(), this.getUserFollowers);
    this.router.get(`${this.path}/:id/followings`, queryIdValidator('User'), authMiddleware(), this.getUserFollowings);
    this.router.post(
      `${this.path}/stream`,
      validationMiddleware(StreamProfileDto),
      authMiddleware(),
      this.createStreamProfile,
    );
    this.router.put(
      `${this.path}/stream`,
      validationMiddleware(StreamProfileDto),
      authMiddleware(),
      this.updateStreamProfile,
    );
    this.router.post(`${this.path}/follow/:id`, validationMiddleware(UserFollowDto), authMiddleware(), this.followUser);
    this.router.put(
      `${this.path}/settings`,
      validationMiddleware(UserSettingDto, false, true),
      authMiddleware(),
      this.updateUserSetting,
    );
    this.router.post(
      `${this.path}/activities`,
      validationMiddleware(UserActivityDto, false, true),
      authMiddleware(),
      this.createUserActivity,
    );
  }

  private getUsers = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._userService.getUsers(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getUser = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const currentUser = request.user;
    const user = await this._userService.getUserByEmail(currentUser?.email);
    if (user) {
      response.send(user);
    } else {
      next(new NotFoundException('User'));
    }
  };

  private updateProfile = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const currentUser = request.user as User;
    const profileData = request.body as UpdateProfileDto;
    try {
      const user = await this._userService.updateProfile(currentUser._id, profileData);
      response.send(user);
    } catch (error) {
      next(error);
    }
  };

  private connectWallet = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const currentUser = request.user;
    const data = request.body as WalletConnectDto;
    try {
      const res = await this._userService.connectWallet(data, currentUser as User);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private disconnectWallet = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const currentUser = request.user;
    const { walletAddress } = request.body as WalletAddressDto;
    try {
      const res = await this._userService.disconnectWallet(walletAddress, currentUser as User);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private deleteUser = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const currentUser = request.user;
    await this._userService.deleteUser(currentUser._id);
    response.status(204).send();
  };

  private getUserStreamFeeds = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const userId = request.params.id;
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy } = request.query;
      const result = await this._feedService.getStreamFeedsByUser(
        request.user as User,
        userId,
        limit,
        page,
        skip,
        query,
        orderBy as string,
      );
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getUserFollowers = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const userId = request.params.id;
      const { page, limit } = getPaginator(request);
      const result = await this._userService.getUserFollowers(request.user as User, userId, limit, page);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getUserFollowings = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const userId = request.params.id;
      const { page, skip, limit, query } = getPaginator(request);
      const result = await this._userService.getUserFollowings(request.user as User, userId, limit, page, skip, query);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private createStreamProfile = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const currentUser = request.user as User;
    const streamProfileData = request.body as StreamProfileDto;
    try {
      await this._userService.createStreamProfile(currentUser, streamProfileData);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private updateStreamProfile = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const currentUser = request.user as User;
    const streamProfileData = request.body as StreamProfileDto;
    try {
      await this._userService.updateStreamProfile(currentUser._id, streamProfileData);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private followUser = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { follow } = request.body as UserFollowDto;
      const id = request.params.id;
      const user = await this._userService.getUserById(id, currentUser._id);
      if (user) {
        await this._userService.followUser(follow, user._id, currentUser._id);
        if (follow) {
          this._notificationService.saveUserFollowNotification(id, currentUser._id);
        }
        response.status(204).send();
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getUserProfile = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const id = request.params.id;
      const user = await this._userService.getUserById(id, currentUser._id);
      if (user) {
        response.send(user);
      } else {
        next(new NotFoundException('User'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getUserSetting = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      const res = await this._userService.getSettings(user._id);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private updateUserSetting = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      const data = request.body as UserSettingDto;
      const res = await this._userService.updateSettings(data, user._id);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private createUserActivity = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      const data = request.body as UserActivityDto;
      const res = await this._userService.createUserActivity(data, user._id);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };
}

export default UserController;
