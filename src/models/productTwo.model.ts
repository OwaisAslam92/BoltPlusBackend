import * as mongoose from 'mongoose';

import { ProductTwo } from '../interfaces';

const productTwoSchema = new mongoose.Schema(
  {
    title: String,
    link: String, // This is link for advertising source
    description: String,
    assetType: { type: String, enum: ['image', 'video'] },
    assetUrl: String, // This is link for advertising content image or video
    status: String,
    createdAt: Date,
    updatedAt: Date,
    cmsId: String,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

productTwoSchema.set('timestamps', true);

// productTwoSchema.index({ updatedAt: -1 });

const productTwoModel = mongoose.model<ProductTwo & mongoose.Document>('productTwo', productTwoSchema);

// productTwoModel.createIndexes();

export default productTwoModel;