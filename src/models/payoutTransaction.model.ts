import * as mongoose from 'mongoose';

import { PAYOUT_METHOD, TRANSACTION_STATUS } from '_app/enums';
import { PayoutTransaction } from '_app/interfaces';

const payoutTransactionSchema = new mongoose.Schema(
  {
    amount: Number,
    currency: String,
    requesterType: {
      type: String,
      required: true,
      enum: ['channel', 'nft_profile', 'user'],
    },
    requester: { type: mongoose.Schema.Types.ObjectId, refPath: 'requesterType' },
    transaction: { type: mongoose.Schema.Types.ObjectId, refPath: 'payoutMethod' },
    payoutMethod: {
      type: String,
      required: true,
      enum: PAYOUT_METHOD,
    },
    status: { type: String, default: TRANSACTION_STATUS.INITIALIZED },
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

payoutTransactionSchema.set('timestamps', true);

payoutTransactionSchema.index({
  amount: 1,
  requesterType: 1,
  requester: 1,
  transaction: 1,
  payoutMethod: 1,
  status: 1,
});

const payoutTransactionModel = mongoose.model<PayoutTransaction & mongoose.Document>(
  'payout_transaction',
  payoutTransactionSchema,
);

// tipTransactionModel.createIndexes();

export default payoutTransactionModel;
