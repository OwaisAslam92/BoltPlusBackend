import * as mongoose from 'mongoose';

import { CircularIcon } from '../interfaces';

const circularIconSchema = new mongoose.Schema(
  {
    channel: { type: mongoose.Schema.Types.ObjectId, ref: 'channel' },
    order: { type: Number },
    status: String,
    createdAt: Date,
    updatedAt: Date,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

circularIconSchema.set('timestamps', true);

// circularIconSchema.index({ order: 1, status: 1 });

const circularIconModel = mongoose.model<CircularIcon & mongoose.Document>('circular_icon', circularIconSchema);

// circularIconModel.createIndexes();

export default circularIconModel;
