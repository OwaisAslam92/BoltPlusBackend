import * as mongoose from 'mongoose';

import { STATUS } from '../enums';
import { ChannelCategory } from '../interfaces';

const channelCategorySchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    background: String,
    icon: String,
    order: Number,
    countries: [String],
    languages: [String],
    status: { type: String, default: STATUS.ACTIVE },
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

channelCategorySchema.set('timestamps', true);

channelCategorySchema.virtual('channels', {
  ref: 'channel',
  localField: '_id',
  foreignField: 'categories',
});

// channelCategorySchema.index({ name: "text", description: "text", status: 1 });

const channelCategoryModel = mongoose.model<ChannelCategory & mongoose.Document>(
  'channel_category',
  channelCategorySchema,
);

// channelCategoryModel.createIndexes();

export default channelCategoryModel;
