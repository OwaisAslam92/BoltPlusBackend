import * as mongoose from 'mongoose';

import { STATUS, STREAM_RECORD_TYPE } from '_app/enums';
import { StreamRecord } from '_app/interfaces';

const streamRecordSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    url: String,
    title: String,
    description: String,
    thumbnail: String,
    thumbnails: [String],
    language: String,
    views: Number,
    duration: Number,
    private: { type: mongoose.Schema.Types.Boolean, default: false },
    streamSession: { type: mongoose.Schema.Types.ObjectId, ref: 'stream_session' },
    protocol: { type: String, enum: STREAM_RECORD_TYPE, default: STREAM_RECORD_TYPE.HLS },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'sub_category' }],
    deleted: { type: Boolean, default: false },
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

streamRecordSchema.set('timestamps', true);

streamRecordSchema.index({ createdAt: 1, user: 1, categories: 1 });
streamRecordSchema.index({ categories: 1 });

const streamRecordModel = mongoose.model<StreamRecord & mongoose.Document>('stream_record', streamRecordSchema);

export default streamRecordModel;
