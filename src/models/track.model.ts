import * as mongoose from 'mongoose';

import { TrackInfo } from '_app/interfaces';

const tracksSchema = new mongoose.Schema(
  {
    device: { type: String, ref: 'device' },
    product: String,
    platform: String,
    version: String,
    session: String,
    endpoint: String,
    method: String,
    payload: Object,
    ipAddress: String,
    createdAt: Date,
    updatedAt: Date,
    host: String,
    userAgent: String,
    origin: String,
    referer: String,
    metadata: Object,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

tracksSchema.set('timestamps', true);

tracksSchema.index({
  device: 1,
  product: 1,
  platform: 1,
  version: 1,
  session: 1,
  endpoint: 1,
  method: 1,
  ipAddress: 1,
  host: 1,
  userAgent: 1,
  origin: 1,
  referer: 1,
});

const trackModel = mongoose.model<TrackInfo & mongoose.Document>('track', tracksSchema);

export default trackModel;
