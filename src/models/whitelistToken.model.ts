import * as mongoose from 'mongoose';

import { WhitelistToken } from '_app/interfaces';

const whitelistTokenSchema = new mongoose.Schema(
  {
    name: String,
    symbol: String,
    contractAddress: String,
    coingeckoId: String,
    blockchain: String,
    tokenDecimal: Number,
    price: Number,
    priceUpdatedAt: Number,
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

whitelistTokenSchema.set('timestamps', true);

// tokenSchema.index({ name: "text", symbol: 1 });

const whitelistTokenModel = mongoose.model<WhitelistToken & mongoose.Document>('whitelistToken', whitelistTokenSchema);

// whitelistTokenModel.createIndexes();

export default whitelistTokenModel;
