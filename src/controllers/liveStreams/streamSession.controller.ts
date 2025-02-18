import { NextFunction, Response } from 'express';

import { AssignModertorDto, BanUserDto, MuteUserDto, UnMuteUserDto } from '_app/dtos';
import { HttpException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware, queryIdValidator, validationMiddleware } from '_app/middlewares';

export class StreamSessionController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/stream/session', loggerFactory.getNamedLogger('stream-session-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(`${this.path}/test`, authMiddleware(), this.testLiveStream);

    this.router.post(
      `${this.path}/moderator`,
      validationMiddleware(AssignModertorDto),
      authMiddleware(),
      this.assignModerator,
    );
    this.router.post(`${this.path}/ban`, validationMiddleware(BanUserDto), authMiddleware(), this.banUser);
    this.router.get(`${this.path}/mute/:id`, queryIdValidator('Streamer'), authMiddleware(), this.getMutedUsers);
    this.router.post(`${this.path}/mute`, validationMiddleware(MuteUserDto), authMiddleware(), this.muteUser);
    this.router.delete(`${this.path}/mute`, validationMiddleware(UnMuteUserDto), authMiddleware(), this.unMuteUser);
    this.router.get(`${this.path}/moderators`, authMiddleware(), this.getModerators);
    this.router.get(`${this.path}/bans`, authMiddleware(), this.getBans);
  }

  private assignModerator = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request?.user as User;
      const data: AssignModertorDto = request.body;
      if (user.id?.toString() === data.user || data.user === data.streamer) {
        next(new HttpException(404, 'Bad request.'));
        return;
      }

      await this._liveStreamService.assignModerator(user, data);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private banUser = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request?.user as User;
      const data: BanUserDto = request.body;
      if (user.id?.toString() === data.user) {
        next(new HttpException(404, 'Bad request.'));
        return;
      }

      await this._liveStreamService.banUser(user, data);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private getMutedUsers = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const userId = request.params.id as string;

      const mutes = await this._liveStreamService.getMutedUsers(userId);
      response.send(mutes);
    } catch (error) {
      next(error);
    }
  };

  private muteUser = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request?.user as User;
      const data: MuteUserDto = request.body;
      if (data.user === data.streamer) {
        next(new HttpException(404, 'Bad request.'));
        return;
      }

      await this._liveStreamService.muteUser(user, data);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private unMuteUser = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request?.user as User;
      const data: UnMuteUserDto = request.body;
      if (data.user === data.streamer) {
        next(new HttpException(404, 'Bad request.'));
        return;
      }

      await this._liveStreamService.unMuteUser(user, data);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private getModerators = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request?.user as User;

      const res = await this._liveStreamService.getLiveStreamModerators(user.id);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private getBans = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request?.user as User;

      const res = await this._liveStreamService.getLiveStreamBannedUsers(user.id);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  // TODO - Remove later
  private testLiveStream = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request?.user as User;
      await this._liveStreamService.handleUserLiveStream(user.id, request.body.status);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
