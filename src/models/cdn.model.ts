import * as mongoose from 'mongoose';

import { Cdn } from '../interfaces';

const cdnSchema = new mongoose.Schema(
  {
    name: String,
    origin: String,
    hostname: String,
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

cdnSchema.set('timestamps', true);

cdnSchema.index({ name: 1, origin: 1, hostname: 1 });

const cdnModel = mongoose.model<Cdn & mongoose.Document>('cdn', cdnSchema);

// cdnModel.createIndexes();

export default cdnModel;
