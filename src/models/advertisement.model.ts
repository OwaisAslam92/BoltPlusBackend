import * as mongoose from 'mongoose';

import { Advertisement } from '../interfaces';

const advertisementSchema = new mongoose.Schema(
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

advertisementSchema.set('timestamps', true);

// advertisementSchema.index({ updatedAt: -1 });

const advertisementModel = mongoose.model<Advertisement & mongoose.Document>('advertisement', advertisementSchema);

// advertisementModel.createIndexes();

export default advertisementModel;
