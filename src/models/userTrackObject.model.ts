import * as mongoose from 'mongoose';

import { PRODUCTS, STATUS } from '_app/enums';
import { UserTrackObjects } from '_app/interfaces/userTrackObject.interface';

const userTrackObjectSchema = new mongoose.Schema(
  {
    name: String,
    code: String,
    product: String,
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

userTrackObjectSchema.set('timestamps', true);

// userTrackObjectSchema.index({ name: 1, code: 1, status: 1 });

const userTrackObjectModel = mongoose.model<UserTrackObjects & mongoose.Document>(
  'userTrackObject',
  userTrackObjectSchema,
);

// userTrackObjectModel.createIndexes();

export default userTrackObjectModel;
