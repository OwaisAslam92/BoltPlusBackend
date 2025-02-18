import * as mongoose from 'mongoose';

import { REACTION_TYPE } from '_app/enums';

import { FeedReaction } from '../interfaces';

const nftFeedReactionSchema = new mongoose.Schema(
  {
    feed: { type: mongoose.Schema.Types.ObjectId, ref: 'nft_feed' },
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

nftFeedReactionSchema.set('timestamps', true);

nftFeedReactionSchema.index({ feed: 1, user: 1, type: 1 });

const nftFeedReactionModel = mongoose.model<FeedReaction & mongoose.Document>(
  'nft_feed_reaction',
  nftFeedReactionSchema,
);

export default nftFeedReactionModel;
