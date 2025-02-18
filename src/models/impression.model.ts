import * as mongoose from 'mongoose';

import { Impression } from '_app/interfaces';

const impressionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['stream_feed', 'nft_feed'], required: true },
    item: { type: mongoose.Schema.Types.ObjectId, refPath: 'type', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    ipAddress: String,
    country: String,
    platform: String,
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

impressionSchema.set('timestamps', true);

impressionSchema.index({ item: 1, ipAddress: 1, country: 1, type: 1, createdAt: 1, user: 1 });

const impressionModel = mongoose.model<Impression & mongoose.Document>('impression', impressionSchema);

export default impressionModel;
