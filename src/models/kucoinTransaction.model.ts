import * as mongoose from 'mongoose';

import { KucoinTransaction } from '../interfaces';

const kucoinTransactionSchema = new mongoose.Schema(
  {
    apiKey: String,
    symbol: String,
    accountName: String,
    onSellingOrders: Number,
    onSellingAmount: Number,
    onBuyingOrders: Number,
    onBuyingAmount: Number,
    balanceOfBase: Number,
    balanceOfAsset: Number,
    totalVolume: Number,
    todayVolume: Number,
    lastUpdate: String,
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

kucoinTransactionSchema.set('timestamps', true);

kucoinTransactionSchema.index({ apiKey: 1, symbol: 1 }, { unique: true });

const kucoinTransactionModel = mongoose.model<KucoinTransaction & mongoose.Document>(
  'kucoin_transaction',
  kucoinTransactionSchema,
);

export default kucoinTransactionModel;
