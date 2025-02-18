import * as mongoose from 'mongoose';

import { UserProduct } from '../interfaces';

const userProductSchema = new mongoose.Schema(
  {
    product: String,
    blocked: Boolean,
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    createdAt: Date,
    updatedAt: Date,
  },
  {
    toJSON: {
      versionKey: false,
      transform: function (doc: any, ret: any) {
        delete ret._id;
        delete ret.createdAt;
        delete ret.updatedAt;
      },
    },
  },
);

userProductSchema.set('timestamps', true);

const userProductModel = mongoose.model<UserProduct & mongoose.Document>('user-product', userProductSchema);

export default userProductModel;
