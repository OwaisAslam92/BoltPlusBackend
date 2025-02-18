import * as mongoose from 'mongoose';

import { NftFollow } from '../interfaces';

const nftProfileFollowSchema = new mongoose.Schema(
  {
    nftProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'nft_profile' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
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

nftProfileFollowSchema.set('timestamps', true);

const nftProfileFollowModel = mongoose.model<NftFollow & mongoose.Document>(
  'nft_profile_follow',
  nftProfileFollowSchema,
);

// channelFollowModel.createIndexes();

export default nftProfileFollowModel;
