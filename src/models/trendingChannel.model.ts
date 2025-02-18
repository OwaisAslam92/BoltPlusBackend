import * as mongoose from 'mongoose';

import { STATUS } from '_app/enums';

import { TrendingChannel } from '../interfaces';

const trendingChannelSchema = new mongoose.Schema(
  {
    channel: { type: mongoose.Schema.Types.ObjectId, ref: 'channel' },
    order: Number,
    status: { type: mongoose.Schema.Types.String, enum: STATUS },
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

trendingChannelSchema.set('timestamps', true);

trendingChannelSchema.index({ channel: 1, order: 1 });
trendingChannelSchema.index({ status: 1, order: 1, createdAt: -1 });

const streamFeedCommentReactionModel = mongoose.model<TrendingChannel & mongoose.Document>(
  'trending_channel',
  trendingChannelSchema,
);

export default streamFeedCommentReactionModel;
