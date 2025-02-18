import * as mongoose from 'mongoose';

import { mongoosastic, mongoosasticPluginOptions } from '_app/config';
import { partnerData } from '_app/migrations/seed/data/partners';

import { STATUS } from '../enums';
import { SubCategory } from '../interfaces';
import { PartnerSchema } from './partner.model';

const schema = new mongoose.Schema(
  {
    name: { type: mongoose.Schema.Types.String, es_indexed: true },
    slug: { type: mongoose.Schema.Types.String, es_indexed: true, unique: true },
    description: String,
    thumbnails: { type: mongoose.Schema.Types.Mixed, es_indexed: true },
    icon: { type: mongoose.Schema.Types.String, es_indexed: true },
    status: { type: String, default: STATUS.ACTIVE },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'category' },
    tags: [{ type: mongoose.Schema.Types.String, es_indexed: true }],
    partner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'partner',
      default: partnerData?.find((item) => item.slug === 'boltplus')?._id,
      es_schema: PartnerSchema,
      es_indexed: true,
      es_select: 'name slug',
    },
    partnerContentLink: { type: mongoose.Schema.Types.String },
    orderInParent: { type: mongoose.Schema.Types.Number },
    views: { type: mongoose.Schema.Types.Number, es_indexed: true },
    posts: { type: mongoose.Schema.Types.Number, es_indexed: true },
    streams: { type: mongoose.Schema.Types.Number, es_indexed: true },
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

schema.index({ name: 1 });
schema.index({ slug: 1 }, { unique: true });
schema.index({ category: 1, status: 1 });
schema.index({ tags: 1 });
schema.index({ createdAt: 1, name: 1, orderInParent: 1 });
schema.index({ views: 1 });

schema.plugin(mongoosastic, {
  ...mongoosasticPluginOptions,
  populate: [{ path: 'partner', select: 'name slug views posts streams' }],
});

schema.virtual('bloomberg_channels', {
  ref: 'bloomberg_channel',
  localField: '_id',
  foreignField: 'category',
});

export const SubCategoryModel = mongoose.model<SubCategory & mongoose.Document>('sub_category', schema);
