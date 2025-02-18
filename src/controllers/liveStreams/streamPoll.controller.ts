import { NextFunction, Response } from 'express';

import { PollCreateDto, PollStatusDto, PollVoteDto, UpdatePollDto } from '_app/dtos';
import { PollEntityType } from '_app/enums';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware, queryIdValidator, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

export class StreamPollController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/stream/polls', loggerFactory.getNamedLogger('stream-poll-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}`, authMiddleware(), this.getStreamPolls);
    this.router.post(`${this.path}`, validationMiddleware(PollCreateDto), authMiddleware(), this.createStreamPoll);
    this.router.post(`${this.path}/vote`, validationMiddleware(PollVoteDto), authMiddleware(), this.addPollVote);
    this.router.delete(`${this.path}/vote`, validationMiddleware(PollVoteDto), authMiddleware(), this.removePollVote);
    this.router.put(
      `${this.path}/:id`,
      queryIdValidator('Stream Poll'),
      validationMiddleware(UpdatePollDto),
      authMiddleware(),
      this.updateStreamPoll,
    );
    this.router.delete(`${this.path}/:id`, queryIdValidator('Stream Poll'), authMiddleware(), this.deleteStreamPoll);
    this.router.post(
      `${this.path}/:id/status`,
      queryIdValidator('Stream Poll'),
      authMiddleware(),
      validationMiddleware(PollStatusDto),
      this.updatePollStatus,
    );
  }

  private getStreamPolls = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const data = await this._pollService.getStreamPolls(page, limit, request.user._id);
      if (data) {
        response.send(data);
      } else {
        next(new NotFoundException('Stream Messages'));
      }
    } catch (error) {
      next(error);
    }
  };

  private createStreamPoll = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      const data = request.body as PollCreateDto;
      const res = await this._pollService.createPoll(data, user.id, PollEntityType.LIVE_STREAM);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private updateStreamPoll = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const pollId = request.params.id;
      const user = request.user as User;
      const data = request.body as UpdatePollDto;
      const res = await this._pollService.updatePoll(pollId, data, user.id);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };

  private deleteStreamPoll = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const pollId = request.params.id;
      const user = request.user as User;
      await this._pollService.removePoll(pollId, user.id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private addPollVote = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const data = request.body as PollVoteDto;
      await this._pollService.addVote(data, request.user._id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private removePollVote = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const data = request.body as PollVoteDto;
      await this._pollService.removeVote(data, request.user._id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private updatePollStatus = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const pollId = request.params.id;
      const { active } = request.body as PollStatusDto;
      const userId = request.user._id?.toString();
      await this._pollService.updatePollStatus(pollId, active, userId);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
