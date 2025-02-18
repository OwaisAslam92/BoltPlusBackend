import * as mongoose from 'mongoose';

import { FeedLike } from '../interfaces';

const nftFeedLikeSchema = new mongoose.Schema(
  {
    feed: { type: mongoose.Schema.Types.ObjectId, ref: 'nft_feed' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    isLike: Boolean,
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

nftFeedLikeSchema.set('timestamps', true);

const nftFeedLikeModel = mongoose.model<FeedLike & mongoose.Document>('nft_feed_like', nftFeedLikeSchema);

// nftFeedLikeModel.createIndexes();

export default nftFeedLikeModel;
