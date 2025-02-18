import * as mongoose from 'mongoose';

import {
  BINANCE_PAYOUT_BIZ_SCENE,
  BINANCE_PAYOUT_METHOD,
  BINANCE_PAYOUT_STATUS,
  BINANCE_PAYOUT_TRANSFER_STATUS,
  BINANCE_PAYOUT_TYPE,
} from '_app/enums';
import { BinancePayoutTransaction } from '_app/interfaces';

const binancePayoutTransactionSchema = new mongoose.Schema(
  {
    requestId: String,
    bizScene: { type: String, enum: BINANCE_PAYOUT_BIZ_SCENE },
    batchName: String,
    currency: String,
    totalAmount: Number,
    totalNumber: Number,
    transferDetailList: [
      {
        merchantSendId: String,
        transferAmount: Number,
        receiveType: { type: String, enum: BINANCE_PAYOUT_TYPE },
        transferMethod: { type: String, enum: BINANCE_PAYOUT_METHOD },
        receiver: String,
        remark: String,
        status: {
          type: String,
          enum: BINANCE_PAYOUT_TRANSFER_STATUS,
          default: BINANCE_PAYOUT_TRANSFER_STATUS.INITIALIZED,
        },
      },
    ],
    status: { type: String, enum: BINANCE_PAYOUT_STATUS },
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

binancePayoutTransactionSchema.set('timestamps', true);

// binancePayoutTransactionSchema.index({ name: "text", status: 1 });

const binancePayoutTransactionModel = mongoose.model<BinancePayoutTransaction & mongoose.Document>(
  'binance_payout_transaction',
  binancePayoutTransactionSchema,
);

// binancePayoutTransactionModel.createIndexes();

export default binancePayoutTransactionModel;
