import * as mongoose from 'mongoose';

import { StripeWebhook } from '_app/interfaces';

const stripeWebhookSchema = new mongoose.Schema(
  {
    eventId: String,
    object: String,
    api_version: Object,
    data: Object,
    headers: Object,
    livemode: Boolean,
    request: Object,
    type: String,
    created: Date,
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

stripeWebhookSchema.set('timestamps', true);

stripeWebhookSchema.index({ api_version: 1, created: 1, createdAt: 1, object: 1 });

const stripeWebhookModel = mongoose.model<StripeWebhook & mongoose.Document>('stripe_webhook', stripeWebhookSchema);

export default stripeWebhookModel;
