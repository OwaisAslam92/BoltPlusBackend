import * as mongoose from 'mongoose';

import { AwsS3Webhook } from '_app/interfaces';

const awsS3Webhook = new mongoose.Schema(
  {
    eventVersion: String,
    eventSource: String,
    awsRegion: String,
    eventTime: Date,
    eventName: String,
    userIdentity: Object,
    requestParameters: Object,
    responseElements: Object,
    s3: Object,
    headers: Object,
    createdAt: Date,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

awsS3Webhook.set('timestamps', true);

awsS3Webhook.index({ id: 1, eventSource: 1, awsRegio: 1, eventName: 1 });

const awsS3WebhookModel = mongoose.model<AwsS3Webhook & mongoose.Document>('aws_s3_webhook', awsS3Webhook);

export default awsS3WebhookModel;
