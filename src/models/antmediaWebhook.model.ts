import * as mongoose from 'mongoose';

import { ANTMEDIA_WEBHOOK_ACTION } from '_app/enums';
import { AntmediaWebhook } from '_app/interfaces';

const antmediaWebhook = new mongoose.Schema(
  {
    appName: String,
    id: String,
    action: { type: String, enum: ANTMEDIA_WEBHOOK_ACTION },
    streamName: String,
    category: String,
    vodName: String,
    vodId: String,
    metadata: String,
    headers: Object,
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

antmediaWebhook.set('timestamps', true);

antmediaWebhook.index({ id: 1, action: 1, streamName: 1 });

const antmediaWebhookModel = mongoose.model<AntmediaWebhook & mongoose.Document>('antmedia_webhook', antmediaWebhook);

// antmediaWebhookModel.createIndexes();

export default antmediaWebhookModel;
