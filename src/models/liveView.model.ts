import * as mongoose from 'mongoose';

import { LiveView } from '_app/interfaces';

const liveViewSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['channel', 'nft_profile', 'user'],
    },
    originId: { type: mongoose.Schema.Types.ObjectId, refPath: 'type' },
    duration: Number,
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

liveViewSchema.set('timestamps', true);

liveViewSchema.index({ boltId: 1, ipAddress: 1, country: 1, type: 1, createdAt: 1, user: 1 });

const liveViewModel = mongoose.model<LiveView & mongoose.Document>('live_view', liveViewSchema);

export default liveViewModel;
