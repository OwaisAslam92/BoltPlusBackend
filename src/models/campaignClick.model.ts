import * as mongoose from 'mongoose';

import { Click } from '_app/interfaces';

const campaignClickSchema = new mongoose.Schema(
  {
    campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'campaign', required: true },
    ipAddress: String,
    country: String,
    referer: String,
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    firebaseUid: String,
    action: String,
    metadata: Object,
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

campaignClickSchema.set('timestamps', true);

// campaignClickSchema.index({ campaign: 1, ipAddress: 1, country: 1, referer: 1, action: 1 });

const campaignClickModel = mongoose.model<Click & mongoose.Document>('campaign_click', campaignClickSchema);

// campaignClickModel.createIndexes();

export default campaignClickModel;
