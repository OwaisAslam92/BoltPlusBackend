import * as mongoose from 'mongoose';

import { REACTION_TYPE } from '_app/enums';

import { FeedReaction } from '../interfaces';

const streamFeedReactionSchema = new mongoose.Schema(
  {
    feed: { type: mongoose.Schema.Types.ObjectId, ref: 'stream_feed' },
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

streamFeedReactionSchema.set('timestamps', true);

streamFeedReactionSchema.index({ feed: 1, user: 1, type: 1 });

const streamFeedReactionModel = mongoose.model<FeedReaction & mongoose.Document>(
  'stream_feed_reaction',
  streamFeedReactionSchema,
);

// streamFeedReactionModel.createIndexes({ feed: 1, user: 1, type: 1 })

export default streamFeedReactionModel;
