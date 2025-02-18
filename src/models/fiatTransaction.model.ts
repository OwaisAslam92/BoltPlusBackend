import * as mongoose from 'mongoose';

import { PAYMENT_METHOD } from '_app/enums';
import { STATUS, TRANSACTION_STATUS } from '_app/enums';
import { Transaction } from '_app/interfaces';

const fiatTransactionSchema = new mongoose.Schema(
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
    directToType: {
      type: String,
      enum: ['stream_feed', 'nft_feed'],
    },
    directTo: { type: mongoose.Schema.Types.ObjectId, refPath: 'directToType' },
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

fiatTransactionSchema.set('timestamps', true);

fiatTransactionSchema.index({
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

const fiatTransactionModel = mongoose.model<Transaction & mongoose.Document>('fiat_transaction', fiatTransactionSchema);

export default fiatTransactionModel;
