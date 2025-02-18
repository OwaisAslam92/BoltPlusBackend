import * as mongoose from 'mongoose';

import { mongoosastic, mongoosasticPluginOptions } from '_app/config';

import { User, UserFollow } from '../interfaces';

export const userSchema = new mongoose.Schema(
  {
    localId: String,
    username: { type: String, index: { unique: true }, es_indexed: true },
    email: String,
    photoUrl: { type: String, es_indexed: true },
    firstName: { type: String, es_indexed: true },
    lastName: { type: String, es_indexed: true },
    phoneNumber: String,
    providers: Object,
    emailVerified: Boolean,
    otpEnabled: Boolean,
    secureWithdraw: Boolean,
    products: [String],
    devices: [{ type: String, ref: 'device' }],
    lastSignedInAt: String,
    agreedTos: Boolean,
    agreedPolicy: Boolean,
    comment: String,
    createdAt: Date,
    updatedAt: Date,
    passwordHash: {
      type: String,
      get: (): undefined => undefined,
    },
    salt: {
      type: String,
      get: (): undefined => undefined,
    },
    country: String,
    suspended: { type: Boolean, default: false },
    suspendedAt: Date,
    suspendedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'admin' },
    subscriptionUrl: { type: String },
    views: { type: mongoose.Schema.Types.Number, default: 0, es_indexed: true },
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

userSchema.virtual('fullName').get(function () {
  return `${this.get('firstName') || ''} ${this.get('lastName') || ''}`.trim();
});

userSchema.set('timestamps', true);

userSchema.virtual('profile', {
  ref: 'user_profile',
  localField: '_id',
  foreignField: 'user',
  justOne: true,
});

userSchema.virtual('streamProfile', {
  ref: 'stream_profile',
  localField: '_id',
  foreignField: 'user',
  justOne: true,
});

userSchema.virtual('nftProfile', {
  ref: 'nft_profile',
  localField: '_id',
  foreignField: 'user',
  justOne: true,
});

userSchema.virtual('channel', {
  ref: 'channel',
  localField: '_id',
  foreignField: 'owner',
  justOne: true,
});

userSchema.virtual('followers', {
  ref: 'user_follow',
  localField: '_id',
  foreignField: 'leader',
  count: true,
});

userSchema.virtual('following', {
  ref: 'user_follow',
  localField: '_id',
  foreignField: 'user',
  count: true,
});

userSchema
  .virtual('followed', {
    ref: 'user_follow',
    localField: '_id',
    foreignField: 'leader',
  })
  .get((obj: UserFollow[]) => obj && obj.length > 0);

userSchema.virtual('settings', {
  ref: 'user_setting',
  localField: '_id',
  foreignField: 'user',
  justOne: true,
});

userSchema.virtual('activities', {
  ref: 'user_activity',
  localField: '_id',
  foreignField: 'user',
});

// var autoPopulateProfile = function (next: any) {
//   this.populate({ path: "profile", select: { firstName: 1, lastName: 1, photoUrl: 1, gender: 1 } });
//   this.populate("streamProfile");
//   this.populate("nftProfile");
//   this.populate("followers");
//   this.populate("following");
//   next();
// };

// userSchema.pre("findOne", autoPopulateProfile).pre("find", { document: true, query: true }, autoPopulateProfile);

userSchema.index({ email: 'text', username: 'text' });
userSchema.index({ suspended: 1 });

userSchema.plugin(mongoosastic, mongoosasticPluginOptions);

const userModel = mongoose.model<User & mongoose.Document>('user', userSchema);

// userModel.createIndexes();

export default userModel;
