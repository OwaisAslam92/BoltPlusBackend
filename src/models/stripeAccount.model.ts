import * as mongoose from 'mongoose';

import { StripeAccount } from '_app/interfaces';

const stripeAccountSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    account_id: String,
    payouts_enabled: Boolean,
    charges_enabled: Boolean,
    details_submitted: Boolean,
    created_at: Date,
    updated_at: Date,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

stripeAccountSchema.set('timestamps', true);

// tokenSchema.index({ name: "text", symbol: 1 });

const stripeAccountModel = mongoose.model<StripeAccount & mongoose.Document>('stripe_account', stripeAccountSchema);

export default stripeAccountModel;
