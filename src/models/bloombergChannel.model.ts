import * as mongoose from 'mongoose';

import { baseSchemaOptions } from '_app/config/schema';

import { IBloombergChannel } from '../interfaces';

const schema = new mongoose.Schema(
  {
    title: { type: mongoose.Schema.Types.String },
    slug: { type: mongoose.Schema.Types.String, unique: true },
    description: { type: mongoose.Schema.Types.String },
    thumbnail: { type: mongoose.Schema.Types.String },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'sub-category' },
    media: { type: mongoose.Schema.Types.Mixed },
    subTitle: { type: mongoose.Schema.Types.Mixed },
    pubDate: { type: mongoose.Schema.Types.String },
  },
  baseSchemaOptions,
);

schema.index({ slug: 1 });

export const BloombergChannelModel = mongoose.model<IBloombergChannel & mongoose.Document>('bloomberg_channel', schema);
