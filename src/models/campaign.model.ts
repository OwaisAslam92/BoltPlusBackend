import * as mongoose from 'mongoose';

import { Campaign } from '_app/interfaces';

const campaignSchema = new mongoose.Schema(
  {
    identify: String,
    name: String,
    description: String,
    targetUrl: String,
    shortUrl: String,
    startDate: String,
    endDate: String,
    platform: String,
    status: String,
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

campaignSchema.set('timestamps', true);

// campaignSchema.index({ name: "text", description: "text", identify: 1, platform: 1, status: 1, shortUrl: 1 });

const campaignModel = mongoose.model<Campaign & mongoose.Document>('campaign', campaignSchema);

// campaignModel.createIndexes();

export default campaignModel;
