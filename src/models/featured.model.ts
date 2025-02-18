import * as mongoose from 'mongoose';

import { Category } from '../interfaces';

const schema = new mongoose.Schema(
  {
    channel: { type: mongoose.Schema.Types.ObjectId, ref: 'channel' },
    streamer: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    manualOrder: Number,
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

schema.set('timestamps', true);

schema.index({ manualOrder: 1 });

export const FeaturedModel = mongoose.model<Category & mongoose.Document>('featured', schema);
