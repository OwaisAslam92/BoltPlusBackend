import * as mongoose from 'mongoose';

import { STATUS } from '_app/enums';
import { Gift } from '_app/interfaces/gift.interface';

const giftSchema = new mongoose.Schema(
  {
    name: String,
    image: String,
    price: Number,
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

giftSchema.set('timestamps', true);

// giftSchema.index({ name: "text", status: 1 });

const giftModel = mongoose.model<Gift & mongoose.Document>('gift', giftSchema);

// giftModel.createIndexes();

export default giftModel;
