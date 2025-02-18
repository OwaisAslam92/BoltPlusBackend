import * as mongoose from 'mongoose';

import { Vod } from '../interfaces';

const VodSchema = new mongoose.Schema(
  {
    rawFileUrl: String,
    hlsUrl: String,
    thumbnail: String,
    inProgress: Boolean,
    folderPath: String,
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

VodSchema.set('timestamps', true);

VodSchema.index({ rawFileUrl: 1, hlsUrl: 1 });

const vodModel = mongoose.model<Vod & mongoose.Document>('vod', VodSchema);

export default vodModel;
