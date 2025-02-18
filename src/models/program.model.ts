import * as mongoose from 'mongoose';

import { STATUS } from '_app/enums';
import { Program } from '_app/interfaces';

const programSchema = new mongoose.Schema(
  {
    epg: { type: mongoose.Schema.Types.ObjectId, ref: 'epg' },
    title: String,
    description: String,
    startDate: String,
    endDate: String,
    country: String,
    city: String,
    status: { type: String, default: STATUS.ACTIVE },
    createdAt: Date,
    updatedAt: Date,
    cmsId: String,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

programSchema.set('timestamps', true);

// programSchema.index({ startDate: -1, endDate: -1, title: 1, country: 1, status: 1 });

const programModel = mongoose.model<Program & mongoose.Document>('program', programSchema);

// programModel.createIndexes();

export default programModel;
