import * as mongoose from 'mongoose';

import { Video } from '../interfaces';

const videoSchema = new mongoose.Schema(
  {
    rawFileUrl: String,
    hlsUrl: String,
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

videoSchema.set('timestamps', true);

videoSchema.index({ rawFileUrl: 1, hlsUrl: 1 });

const videoModel = mongoose.model<Video & mongoose.Document>('video', videoSchema);

export default videoModel;
