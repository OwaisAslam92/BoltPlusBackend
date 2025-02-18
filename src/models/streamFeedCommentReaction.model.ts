import * as mongoose from 'mongoose';

import { REACTION_TYPE } from '_app/enums';

import { FeedCommentReaction } from '../interfaces';

const streamFeedCommentReactionSchema = new mongoose.Schema(
  {
    comment: { type: mongoose.Schema.Types.ObjectId, ref: 'stream_feed_comment' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    type: { type: mongoose.Schema.Types.String, enum: REACTION_TYPE },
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
    autoIndex: true,
  },
);

streamFeedCommentReactionSchema.set('timestamps', true);

streamFeedCommentReactionSchema.index({ comment: 1, user: 1, type: 1 });

const streamFeedCommentReactionModel = mongoose.model<FeedCommentReaction & mongoose.Document>(
  'stream_feed_comment_reaction',
  streamFeedCommentReactionSchema,
);

// streamFeedReactionModel.createIndexes({ feed: 1, user: 1, type: 1 })

export default streamFeedCommentReactionModel;
