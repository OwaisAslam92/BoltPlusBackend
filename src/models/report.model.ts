import * as mongoose from 'mongoose';

import { REPORT_TYPE } from '../enums';
import { Report } from '../interfaces';

const reportSchema = new mongoose.Schema(
  {
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    entityType: { type: String, enum: REPORT_TYPE },
    entityId: { type: mongoose.Schema.Types.ObjectId, refPath: 'entityType' },
    reason: String,
    content: String,
    processed: Boolean,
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
        ret.type = ret.entityType;
        ret.entity = ret.entityId;
        delete ret.entityId;
        delete ret.entityType;
      },
    },
  },
);

reportSchema.set('timestamps', true);

reportSchema.index({ reporter: 1, entityType: 1, entityId: 1, reason: 1, content: 'text', processed: 1 });

const reportModel = mongoose.model<Report & mongoose.Document>('report', reportSchema);

export default reportModel;
