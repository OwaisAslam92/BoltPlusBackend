import * as mongoose from 'mongoose';

import { PAYMENT_METHOD } from '_app/enums';
import { TRANSACTION_STATUS } from '_app/enums';
import { TipTransaction } from '_app/interfaces';

const tipTransactionSchema = new mongoose.Schema(
  {
    amount: Number,
    fee: Number,
    currency: String,
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    receiverType: {
      type: String,
      required: true,
      enum: ['channel', 'nft_profile', 'stream_profile'],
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

tipTransactionSchema.set('timestamps', true);

// giftSchema.index({ name: "text", status: 1 });

const tipTransactionModel = mongoose.model<TipTransaction & mongoose.Document>('tip_transaction', tipTransactionSchema);

// tipTransactionModel.createIndexes();

export default tipTransactionModel;
