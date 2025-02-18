import * as mongoose from 'mongoose';

import { REACTION_TYPE, STATUS } from '../enums';
import { FeedCommentReaction, FeedLike, FeedReaction, StreamFeed } from '../interfaces';

const streamFeedCommentSchema = new mongoose.Schema(
  {
    feed: { type: mongoose.Schema.Types.ObjectId, ref: 'stream_feed' },
    parentComment: { type: mongoose.Schema.Types.ObjectId, ref: 'stream_feed_comment' },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    text: String,
    draftContent: String,
    giphy: Object,
    image: String,
    video: String,
    videoOrigin: String,
    thumbnail: String,
    processing: Boolean,
    status: { type: String, enum: STATUS },
    createdAt: Date,
    updatedAt: Date,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
      versionKey: false,
      transform: function (doc: any, ret: any) {
        delete ret._id;
      },
    },
  },
);

streamFeedCommentSchema.set('timestamps', true);

streamFeedCommentSchema.virtual('replies', {
  ref: 'stream_feed_comment',
  localField: '_id',
  foreignField: 'parentComment',
});

streamFeedCommentSchema.virtual('repliesCount', {
  ref: 'stream_feed_comment',
  localField: '_id',
  foreignField: 'parentComment',
  count: true,
  // match: (comment: StreamFeed) => ({ _id: comment.paranetComment }),
});

streamFeedCommentSchema.virtual('likes', {
  ref: 'stream_feed_comment_reaction',
  localField: '_id',
  foreignField: 'comment',
  count: true,
  match: () => ({ type: REACTION_TYPE.LIKE }),
});

streamFeedCommentSchema
  .virtual('isLiked', {
    ref: 'stream_feed_comment_reaction',
    localField: '_id',
    foreignField: 'comment',
  })
  .get((obj: FeedCommentReaction[]) => obj && obj.length > 0);

const streamFeedCommentModel = mongoose.model<StreamFeed & mongoose.Document>(
  'stream_feed_comment',
  streamFeedCommentSchema,
);

// streamFeedModel.createIndexes();

export default streamFeedCommentModel;
