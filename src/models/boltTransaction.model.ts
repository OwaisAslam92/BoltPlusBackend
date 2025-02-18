import * as mongoose from 'mongoose';

import { CURRENCY_TYPE, DIRECT_TO_TYPE, PAYMENT_METHOD, RECEIVER_TYPE } from '_app/enums';
import { STATUS, TRANSACTION_STATUS } from '_app/enums';
import { Transaction } from '_app/interfaces';

const boltTransactionSchema = new mongoose.Schema(
  {
    bolt: Number,
    amount: Number,
    fee: Number,
    currencyType: {
      type: String,
      required: true,
      enum: CURRENCY_TYPE,
    },
    currency: String,
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    receiverType: {
      type: String,
      required: true,
      enum: RECEIVER_TYPE,
    },
    receiver: { type: mongoose.Schema.Types.ObjectId, refPath: 'receiverType' },
    directToType: {
      type: String,
      enum: DIRECT_TO_TYPE,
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

boltTransactionSchema.set('timestamps', true);

boltTransactionSchema.index({
  paymentMethod: 1,
  amount: 1,
  status: 1,
  currencyType: 1,
  currency: 1,
  receiverType: 1,
  directToType: 1,
  sender: 1,
  receiver: 1,
  transaction: 1,
  directTo: 1,
});

const boltTransactionModel = mongoose.model<Transaction & mongoose.Document>('bolt_transaction', boltTransactionSchema);

export default boltTransactionModel;
