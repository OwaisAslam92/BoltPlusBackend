import * as mongoose from 'mongoose';

import { ApiToken } from '../interfaces';

const apiTokenSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    token: String,
    hash: String,
    expireAt: Date,
    lastUsedAt: Date,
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
        delete ret.hash;
      },
    },
  },
);

apiTokenSchema.virtual('expired').get(function () {
  return this.get('expireAt') < new Date();
});

apiTokenSchema.set('timestamps', true);

apiTokenSchema.index({ token: 1, hash: 1 });

const apiTokenModel = mongoose.model<ApiToken & mongoose.Document>('api_token', apiTokenSchema);

export default apiTokenModel;
