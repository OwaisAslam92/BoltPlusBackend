import * as mongoose from 'mongoose';

import { Device } from '../interfaces';

const deviceSchema = new mongoose.Schema(
  {
    _id: String,
    token: String,
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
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

deviceSchema.set('timestamps', true);

const deviceModel = mongoose.model<Device & mongoose.Document>('device', deviceSchema);

// deviceModel.createIndexes();

export default deviceModel;
