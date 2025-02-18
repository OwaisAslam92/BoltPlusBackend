import * as mongoose from 'mongoose';

import { UserSetting } from '../interfaces';

const userSettingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    emailStreamingLive: { type: Boolean, default: true },
    emailFeedPost: { type: Boolean, default: true },
    emailFeedComment: { type: Boolean, default: true },
    emailFeedTags: { type: Boolean, default: true },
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

userSettingSchema.set('timestamps', true);

const userSettingModel = mongoose.model<UserSetting & mongoose.Document>('user_setting', userSettingSchema);

// userProfileModel.createIndexes();

export default userSettingModel;
