import * as mongoose from 'mongoose';

import { UserActivity } from '../interfaces';

const userActivitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'event' },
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

userActivitySchema.set('timestamps', true);

const userActivityModel = mongoose.model<UserActivity & mongoose.Document>('user_activity', userActivitySchema);

export default userActivityModel;
