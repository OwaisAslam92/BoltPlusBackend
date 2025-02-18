import * as mongoose from 'mongoose';

import { STATUS } from '../enums';
import { FeedLike, NFTFeed } from '../interfaces';

const nftFeedSchema = new mongoose.Schema(
  {
    community: { type: mongoose.Schema.Types.ObjectId, ref: 'nft_profile' },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    text: String,
    image: String,
    video: String,
    videoOrigin: String,
    thumbnail: String,
    processing: Boolean,
    status: { type: String, enum: STATUS },
    public: Boolean,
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

nftFeedSchema.set('timestamps', true);

nftFeedSchema.virtual('likes', {
  ref: 'nft_feed_like',
  localField: '_id',
  foreignField: 'feed',
  count: true,
  match: () => ({ isLike: true }),
});

nftFeedSchema
  .virtual('isLiked', {
    ref: 'nft_feed_like',
    localField: '_id',
    foreignField: 'feed',
  })
  .get((obj: FeedLike[]) => obj && obj.length > 0);

const nftFeedModel = mongoose.model<NFTFeed & mongoose.Document>('nft_feed', nftFeedSchema);

// nftFeedModel.createIndexes();

export default nftFeedModel;
