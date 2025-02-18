import * as mongoose from 'mongoose';

import { TrandingTag } from '../interfaces';

const trendingTagSchema = new mongoose.Schema(
  {
    tag: { type: mongoose.Schema.Types.ObjectId, ref: 'tag', unique: true },
    order: Number,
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

const trendingTagModel = mongoose.model<TrandingTag & mongoose.Document>('trending_tag', trendingTagSchema);

export default trendingTagModel;
