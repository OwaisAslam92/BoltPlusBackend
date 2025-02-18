import * as mongoose from 'mongoose';

import { AwsIvsWebhook } from '_app/interfaces';

const awsIvsWebhook = new mongoose.Schema(
  {
    version: String,
    eventId: String,
    'detail-type': String,
    source: String,
    account: String,
    time: Date,
    region: String,
    resources: [String],
    detail: Object,
    createdAt: Date,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

awsIvsWebhook.set('timestamps', true);

awsIvsWebhook.index({ id: 1 });

const awsIvsWebhookModel = mongoose.model<AwsIvsWebhook & mongoose.Document>('aws_ivs_webhook', awsIvsWebhook);

export default awsIvsWebhookModel;
