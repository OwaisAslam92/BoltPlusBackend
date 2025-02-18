import * as mongoose from 'mongoose';

import { UserProfile } from '../interfaces';

const userProfileSchema = new mongoose.Schema(
  {
    avatar: String,
    language: String,
    gender: String,
    firstName: String,
    lastName: String,
    photoUrl: String,
    coverImage: String,
    interests: Array,
    bio: String,
    discordId: String,
    twitterId: String,
    instagramId: String,
    website: String,
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    comment: String,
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

userProfileSchema.set('timestamps', true);

userProfileSchema.index({ firstName: 'text', lastName: 'text' }, { language_override: 'en' });

const userProfileModel = mongoose.model<UserProfile & mongoose.Document>('user_profile', userProfileSchema);

// userProfileModel.createIndexes();

export default userProfileModel;
