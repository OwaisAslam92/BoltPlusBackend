import * as mongoose from 'mongoose';

import { STRIPE_TRANSACTION_STATUS } from '_app/enums';
import { StripeTransaction } from '_app/interfaces';

const stripeTransactionSchema = new mongoose.Schema(
  {
    payId: String,
    hosted_invoice_url: String,
    invoice_pdf: String,
    status: { type: String, default: STRIPE_TRANSACTION_STATUS.INITIALIZED },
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

stripeTransactionSchema.set('timestamps', true);

const stripeTransactionModel = mongoose.model<StripeTransaction & mongoose.Document>(
  'stripe_transaction',
  stripeTransactionSchema,
);

export default stripeTransactionModel;
