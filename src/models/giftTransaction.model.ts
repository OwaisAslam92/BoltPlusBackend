import * as mongoose from 'mongoose';

import { PAYMENT_METHOD } from '_app/enums';
import { STATUS, TRANSACTION_STATUS } from '_app/enums';
import { GiftTransaction } from '_app/interfaces';

const giftTransactionSchema = new mongoose.Schema(
  {
    amount: Number,
    fee: Number,
    currency: String,
    gift: { type: mongoose.Schema.Types.ObjectId, ref: 'gift' },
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

giftTransactionSchema.set('timestamps', true);

// giftSchema.index({ name: "text", status: 1 });

const giftTransactionModel = mongoose.model<GiftTransaction & mongoose.Document>(
  'gift_transaction',
  giftTransactionSchema,
);

// giftTransactionModel.createIndexes();

export default giftTransactionModel;
