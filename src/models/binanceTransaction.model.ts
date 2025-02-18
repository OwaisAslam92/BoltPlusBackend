import * as mongoose from 'mongoose';

import { BINANCE_TRANSACTION_STATUS } from '_app/enums';
import { BinanceTransaction } from '_app/interfaces';

const binanceTransactionSchema = new mongoose.Schema(
  {
    prepayId: String,
    status: { type: String, default: BINANCE_TRANSACTION_STATUS.INITIALIZED },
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

binanceTransactionSchema.set('timestamps', true);

// binanceTransactionSchema.index({ gift: 1, prepayId: 1, sender: 1, receiver: 1, status: 1 });

const binanceTransactionModel = mongoose.model<BinanceTransaction & mongoose.Document>(
  'binance_transaction',
  binanceTransactionSchema,
);

// binanceTransactionModel.createIndexes();

export default binanceTransactionModel;
