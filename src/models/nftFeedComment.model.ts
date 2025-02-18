import * as mongoose from 'mongoose';

import { STATUS } from '../enums';
import { NFTFeed } from '../interfaces';

const nftFeedCommentSchema = new mongoose.Schema(
  {
    feed: { type: mongoose.Schema.Types.ObjectId, ref: 'nft_feed' },
    parentComment: { type: mongoose.Schema.Types.ObjectId, ref: 'nft_feed_comment' },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    text: String,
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

nftFeedCommentSchema.set('timestamps', true);

const nftFeedCommentModel = mongoose.model<NFTFeed & mongoose.Document>('nft_feed_comment', nftFeedCommentSchema);

export default nftFeedCommentModel;
