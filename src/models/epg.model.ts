import * as mongoose from 'mongoose';

import { STATUS } from '_app/enums';

import { Epg } from '../interfaces';

const epgSchema = new mongoose.Schema(
  {
    channel: { type: mongoose.Schema.Types.ObjectId, ref: 'channel' },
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

epgSchema.set('timestamps', true);

// epgSchema.index({ status: 1 });

const epgModel = mongoose.model<Epg & mongoose.Document>('epg', epgSchema);

// epgModel.createIndexes();

export default epgModel;
