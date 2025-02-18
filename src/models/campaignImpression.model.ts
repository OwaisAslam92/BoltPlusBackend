import * as mongoose from 'mongoose';

import { CampaignImpression } from '_app/interfaces';

const campaignImpressionSchema = new mongoose.Schema(
  {
    campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'campaign', required: true },
    ipAddress: String,
    country: String,
    referer: String,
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

campaignImpressionSchema.set('timestamps', true);

// campaignImpressionSchema.index({ campaign: 1, ipAddress: 1, country: 1, referer: 1 });

const campaignImpressionModel = mongoose.model<CampaignImpression & mongoose.Document>(
  'campaign_impression',
  campaignImpressionSchema,
);

// campaignImpressionModel.createIndexes();

export default campaignImpressionModel;
