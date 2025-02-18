import { NextFunction, Response } from 'express';
import { isValidObjectId } from 'mongoose';

import {
  FeedCommentLikeDto,
  FeedCommentsPaginationQueryDto,
  FeedCommentsReplyPaginationQueryDto,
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

class StreamFeedCommentController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/feed/stream/comment', loggerFactory.getNamedLogger('feed-stream-comment-controller'));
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
      `${this.path}/like/:id`,
      queryIdValidator('Comment'),
      queryMiddleware(FeedCommentLikeDto),
      authMiddleware(),
      this.likeFeedComment,
    );
  }
  private getFeedComments = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const { limit = 3, lastCommentId } = (request.query as any) as FeedCommentsPaginationQueryDto;
      const feedId = request.params.id;
      const result = await this._feedService.getStreamFeedComments(request.user as User, feedId, limit, lastCommentId);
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
      const result = await this._feedService.getStreamFeedCommentReplies(
        request.user as User,
        feedId,
        limit,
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

  private likeFeedComment = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { like = true } = request.body as FeedCommentLikeDto;
      const commentId = request.params.id;
      await this._feedService.likeStreamFeedComment(like, commentId, currentUser._id);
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
}

export default StreamFeedCommentController;
