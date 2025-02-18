import * as mongoose from 'mongoose';

import { BPLink, LINK_TYPE } from '../interfaces';

const schema = new mongoose.Schema(
  {
    linkId: { type: mongoose.Schema.Types.String, unique: true },
    type: {
      type: String,
      enum: LINK_TYPE,
    },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    shares: { type: mongoose.Schema.Types.Number },
    meta: { type: mongoose.Schema.Types.Mixed },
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

schema.set('timestamps', true);

schema.index({ linkId: 1 });
schema.index({ linkId: 1, type: 1 });
schema.index({ entityId: 1 });

const bpLinkModel = mongoose.model<BPLink & mongoose.Document>('link', schema);

export default bpLinkModel;
