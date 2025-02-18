import * as mongoose from 'mongoose';

import { BinanceWebhook } from '_app/interfaces';

const binanceWebhookSchema = new mongoose.Schema(
  {
    bizType: String,
    data: Object,
    bizId: String,
    bizStatus: String,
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

binanceWebhookSchema.set('timestamps', true);

// binanceTransactionSchema.index({ gift: 1, prepayId: 1, sender: 1, receiver: 1, status: 1 });

const binanceWebhookModel = mongoose.model<BinanceWebhook & mongoose.Document>('binance_webhook', binanceWebhookSchema);

// binanceWebhookModel.createIndexes();

export default binanceWebhookModel;
