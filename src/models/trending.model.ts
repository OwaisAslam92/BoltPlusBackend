import * as mongoose from 'mongoose';

import { baseSchemaOptions } from '_app/config/schema';
import { TRENDING_TYPE } from '_app/enums';
import { ITrending } from '_app/interfaces';

const schema = new mongoose.Schema(
  {
    type: { type: String, enum: TRENDING_TYPE },
    entity: { type: mongoose.Schema.Types.ObjectId, refPath: 'type' },
    streams: { type: mongoose.Schema.Types.Number },
    views: { type: mongoose.Schema.Types.Number },
    posts: { type: mongoose.Schema.Types.Number },
    comments: { type: mongoose.Schema.Types.Number },
    order: { type: mongoose.Schema.Types.Number, default: 0 },
  },
  { ...baseSchemaOptions },
);

export const Trending = mongoose.model<ITrending>('trending', schema);
