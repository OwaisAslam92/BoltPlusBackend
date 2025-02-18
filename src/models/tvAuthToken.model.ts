import * as mongoose from 'mongoose';

import { TvAuthToken } from '../interfaces';

const tvAuthTokenSchema = new mongoose.Schema(
  {
    identity: String,
    token: String,
    nonce: String,
    status: String,
    expiresAt: Date,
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

tvAuthTokenSchema.set('timestamps', true);

tvAuthTokenSchema.index({ identity: 1, code: 1, type: 1, token: 1 });

const tvAuthTokenModel = mongoose.model<TvAuthToken & mongoose.Document>('tv_auth_token', tvAuthTokenSchema);

export default tvAuthTokenModel;
