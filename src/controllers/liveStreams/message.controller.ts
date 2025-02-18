import { NextFunction, Request, Response } from 'express';

import { MessagesDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { authMiddleware, queryIdValidator, validationMiddleware } from '_app/middlewares';

export class MessageController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/messages', loggerFactory.getNamedLogger('message-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(
      `${this.path}/channel/:id/`,
      queryIdValidator('Channel'),
      validationMiddleware(MessagesDto),
      authMiddleware(),
      this.getChannelMessages,
    );
    this.router.post(
      `${this.path}/nft/:id`,
      queryIdValidator('NFT profile'),
      validationMiddleware(MessagesDto),
      authMiddleware(),
      this.getNftMessages,
    );
    this.router.post(
      `${this.path}/stream/:id`,
      queryIdValidator('Stream Profile'),
      validationMiddleware(MessagesDto),
      authMiddleware(),
      this.getStreamMessages,
    );
  }

  private getChannelMessages = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { lastMessageId }: MessagesDto = request.body;
      const channel = await this._messageService.getChannelMessages(request.params.id, lastMessageId);
      if (channel) {
        response.send(channel);
      } else {
        next(new NotFoundException('Channel Messages'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getNftMessages = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { lastMessageId }: MessagesDto = request.body;
      const data = await this._messageService.getNftMessages(request.params.id, lastMessageId);
      if (data) {
        response.send(data);
      } else {
        next(new NotFoundException('NFT Messages'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getStreamMessages = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { lastMessageId }: MessagesDto = request.body;
      const data = await this._messageService.getStreamMessages(request.params.id, lastMessageId);
      if (data) {
        response.send(data);
      } else {
        next(new NotFoundException('Stream Messages'));
      }
    } catch (error) {
      next(error);
    }
  };
}
