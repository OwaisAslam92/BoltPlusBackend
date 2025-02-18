import * as mongoose from 'mongoose';

import { PAYMENT_METHOD } from '_app/enums';
import { STATUS, TRANSACTION_STATUS } from '_app/enums';
import { Transaction } from '_app/interfaces';

const cryptoTransactionSchema = new mongoose.Schema(
  {
    bolt: Number,
    amount: Number,
    fee: Number,
    currency: String,
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    receiverType: {
      type: String,
      required: true,
      enum: ['channel', 'nft_profile', 'user'],
    },
    receiver: { type: mongoose.Schema.Types.ObjectId, refPath: 'receiverType' },
    status: { type: String, default: TRANSACTION_STATUS.INITIALIZED },
    transaction: { type: mongoose.Schema.Types.ObjectId, refPath: 'paymentMethod' },
    paymentMethod: {
      type: String,
      required: true,
      enum: PAYMENT_METHOD,
    },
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

cryptoTransactionSchema.set('timestamps', true);

cryptoTransactionSchema.index({
  paymentMethod: 1,
  status: 1,
  receiverType: 1,
  currency: 1,
  directToType: 1,
  sender: 1,
  receiver: 1,
  transaction: 1,
  directTo: 1,
});

const cryptoTransactionModel = mongoose.model<Transaction & mongoose.Document>(
  'crypto_transaction',
  cryptoTransactionSchema,
);

export default cryptoTransactionModel;
