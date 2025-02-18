import * as mongoose from 'mongoose';

import { partnerData } from '_app/migrations/seed/data/partners';

import { STATUS } from '../enums';
import { Category } from '../interfaces';

const schema = new mongoose.Schema(
  {
    name: String,
    slug: String,
    description: String,
    thumbnails: { type: mongoose.Schema.Types.Mixed },
    icon: String,
    order: Number,
    status: { type: String, default: STATUS.ACTIVE },
    tags: [{ type: mongoose.Schema.Types.String }],
    partner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'partner',
      default: partnerData?.find((item) => item.slug === 'boltplus')?._id,
    },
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

schema.virtual('subCategories', {
  ref: 'sub_category',
  localField: '_id',
  foreignField: 'category',
  count: true,
});

schema.set('timestamps', true);

schema.index({ status: 1 });
schema.index({ slug: 1 });
schema.index({ order: 1 });
schema.index({ tags: 1 });

export const CategoryModel = mongoose.model<Category & mongoose.Document>('category', schema);
