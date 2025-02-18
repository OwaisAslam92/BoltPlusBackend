import { NextFunction, Response } from 'express';
import { isValidObjectId } from 'mongoose';

import {
  FeedCommentsPaginationQueryDto,
  FeedCommentsReplyPaginationQueryDto,
  FeedReactionDto,
  StreamFeedCreateDto,
} from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { RequestWithUser, User } from '_app/interfaces';
import {
  authMiddleware,
  paramsValidator,
  queryIdValidator,
  queryMiddleware,
  validationMiddleware,
} from '_app/middlewares';
import { FFMPEGService } from '_app/services';

export class V2StreamFeedCommentController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/v2/feed/stream/comment', loggerFactory.getNamedLogger('v2-feed-stream-comment-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/:id`, queryIdValidator('Comment'), authMiddleware(), this.getFeedComments);
    this.router.post(
      `${this.path}/:id`,
      queryIdValidator('Feed'),
      validationMiddleware(StreamFeedCreateDto),
      authMiddleware(),
      this.createFeedComment,
    );
    this.router.get(
      `${this.path}/:feedId/reply/:commentId`,
      paramsValidator([
        { name: 'feedId', validator: isValidObjectId },
        { name: 'commentId', validator: isValidObjectId },
      ]),
      authMiddleware(),
      this.getFeedCommentReply,
    );
    this.router.post(
      `${this.path}/:id/reply/:commentId`,
      paramsValidator([
        { name: 'id', validator: isValidObjectId },
        { name: 'commentId', validator: isValidObjectId },
      ]),
      validationMiddleware(StreamFeedCreateDto),
      authMiddleware(),
      this.createFeedCommentReply,
    );
    this.router.delete(`${this.path}/:id`, queryIdValidator('Comment'), authMiddleware(), this.deleteFeedComment);
    this.router.post(
      `${this.path}/:id/reaction`,
      queryIdValidator('Comment'),
      validationMiddleware(FeedReactionDto),
      authMiddleware(),
      this.addCommentReaction,
    );
    this.router.delete(
      `${this.path}/:id/reaction`,
      queryIdValidator('Comment'),
      validationMiddleware(FeedReactionDto),
      authMiddleware(),
      this.removeCommentReaction,
    );
    this.router.get(
      `${this.path}/:id/reaction/users`,
      queryIdValidator('Comment'),
      queryMiddleware(FeedReactionDto),
      authMiddleware(),
      this.getReactionUsers,
    );
  }
  private getFeedComments = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { limit = 3, lastCommentId } = (request.query as any) as FeedCommentsPaginationQueryDto;
      const feedId = request.params.id;
      const result = await this._feedService.getStreamFeedCommentsV2(
        request.user as User,
        feedId,
        Number(limit),
        lastCommentId,
      );
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getFeedCommentReply = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { limit = 3, lastReplyId } = (request.query as any) as FeedCommentsReplyPaginationQueryDto;
      const feedId = request.params.feedId;
      const commentId = request.params.commentId;
      const result = await this._feedService.getStreamFeedCommentRepliesV2(
        request.user as User,
        feedId,
        Number(limit),
        commentId,
        lastReplyId,
      );
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private createFeedComment = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const feedId = request.params.id;
      const data = request.body as StreamFeedCreateDto;
      const result = await this._feedService.createStreamFeedComment(feedId, data, currentUser._id);
      if (data.video) {
        FFMPEGService.processFeedVideo({
          originUrl: data.video,
          id: result.id,
          folder: 'feed/stream/comment',
          type: 'stream',
        });
      }
      this._notificationService.saveStreamFeedCommentNotification(currentUser, feedId, result.id);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private createFeedCommentReply = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const feedId = request.params.id;
      const commentId = request.params.commentId;
      const data = request.body as StreamFeedCreateDto;
      const result = await this._feedService.createStreamFeedCommentReply(feedId, commentId, data, currentUser._id);
      if (data.video) {
        FFMPEGService.processFeedVideo({
          originUrl: data.video,
          id: result.id,
          folder: 'feed/stream/comment',
          type: 'stream',
        });
      }
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private addCommentReaction = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { type } = request.body as FeedReactionDto;
      const commentId = request.params.id;
      const commentReaction = await this._feedService.addStreamFeedCommentReaction(type, commentId, currentUser._id);
      this._notificationService.saveStreamFeedCommentReaction(currentUser, commentId, commentReaction);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private removeCommentReaction = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { type } = request.body as FeedReactionDto;
      const commentId = request.params.id;
      await this._feedService.removeStreamFeedCommentReaction(type, commentId, currentUser._id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private deleteFeedComment = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const commentId = request.params.id;
      const user = request.user as User;
      await this._feedService.deleteStreamFeedComment(commentId, user._id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private getReactionUsers = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const commentId = request.params.id;
      const { type } = (request.query as any) as FeedReactionDto;
      const res = await this._feedService.getStreamFeedCommentReactionUsers(commentId, type);
      response.send(res);
    } catch (error) {
      next(error);
    }
  };
}
