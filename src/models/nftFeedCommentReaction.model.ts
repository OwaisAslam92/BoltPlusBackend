import * as mongoose from 'mongoose';

import { REACTION_TYPE } from '_app/enums';

import { FeedCommentReaction } from '../interfaces';

const nftFeedCommentReactionSchema = new mongoose.Schema(
  {
    comment: { type: mongoose.Schema.Types.ObjectId, ref: 'nft_feed_comment' },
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

nftFeedCommentReactionSchema.set('timestamps', true);

nftFeedCommentReactionSchema.index({ comment: 1, user: 1, type: 1 });

const nftFeedCommentReactionModel = mongoose.model<FeedCommentReaction & mongoose.Document>(
  'nft_feed_comment_reaction',
  nftFeedCommentReactionSchema,
);

export default nftFeedCommentReactionModel;
