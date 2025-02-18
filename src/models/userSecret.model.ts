import * as mongoose from 'mongoose';

import { MFA_TYPE } from '_app/enums';

import { UserSecret } from '../interfaces';

const userSecretSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    secret: String,
    backupCode: [String],
    type: { type: mongoose.Schema.Types.String, enum: MFA_TYPE },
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
        delete ret.secret;
        delete ret.backupCode;
      },
    },
    autoIndex: true,
  },
);

userSecretSchema.set('timestamps', true);

userSecretSchema.index({ user: 1, type: 1 });

const userSecretModel = mongoose.model<UserSecret & mongoose.Document>('user_secret', userSecretSchema);

export default userSecretModel;
