import * as mongoose from 'mongoose';

import { Token } from '_app/interfaces';

const tokenSchema = new mongoose.Schema(
  {
    name: String,
    symbol: String,
    contractAddress: String,
    tokenDecimal: Number,
    coingeckoId: String,
    moonpayId: String,
    blockchain: String,
    createdAt: Date,
    updatedAt: Date,
    logo: String,
    usdPrice: String,
    priceChangePercentage24h: String,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

tokenSchema.set('timestamps', true);

// tokenSchema.index({ name: "text", symbol: 1 });

const tokenModel = mongoose.model<Token & mongoose.Document>('token', tokenSchema);

// tokenModel.createIndexes();

export default tokenModel;
