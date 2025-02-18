import * as mongoose from 'mongoose';

import { BoltId } from '../interfaces';

const boltIdSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['channel', 'nft_profile', 'user'],
    },
    originId: { type: mongoose.Schema.Types.ObjectId, refPath: 'type' },
    url: { type: String, index: { unique: true } },
    createdAt: String,
    updatedAt: String,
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

boltIdSchema.set('timestamps', true);

const boltIdModel = mongoose.model<BoltId & mongoose.Document>('bolt_id', boltIdSchema);

export default boltIdModel;
