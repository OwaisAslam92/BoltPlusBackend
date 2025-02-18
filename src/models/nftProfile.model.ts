import * as mongoose from 'mongoose';

import { STATUS } from '../enums';
import { NftFollow, NftProfile } from '../interfaces';

const nftProfileSchema = new mongoose.Schema(
  {
    contractAddress: String,
    slug: String,
    host: String,
    order: Number,
    createdAt: Date,
    updatedAt: Date,
    nftId: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    status: { type: String, default: STATUS.ACTIVE },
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

nftProfileSchema.set('timestamps', true);

nftProfileSchema.virtual('followers', {
  ref: 'nft_profile_follow',
  localField: '_id',
  foreignField: 'nftProfile',
  count: true,
});

nftProfileSchema
  .virtual('followed', {
    ref: 'nft_profile_follow',
    localField: '_id',
    foreignField: 'nftProfile',
  })
  .get((obj: NftFollow[]) => obj && obj.length > 0);

const autoPopulate = function (next: any) {
  this.populate('followers');
  next();
};

nftProfileSchema.pre('findOne', autoPopulate).pre('find', autoPopulate);

const nftProfileModel = mongoose.model<NftProfile & mongoose.Document>('nft_profile', nftProfileSchema);

// nftProfileModel.createIndexes();

export default nftProfileModel;
