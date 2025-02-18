import { STRIPE_TRANSACTION_STATUS } from '_app/enums';

export interface StripeTransaction {
  _id?: string;
  payId: string;
  hosted_invoice_url: string;
  invoice_pdf: string;
  status: STRIPE_TRANSACTION_STATUS;
  createdAt: Date;
  updatedAt: Date;
}

export interface StripeWebhook {
  eventId: string;
  object: string;
  api_version: string;
  data: object;
  livemode: boolean;
  request: object;
  type: string;
  headers: object;
  created: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface StripeAccount {
  _id?: string;
  user: string;
  account_id: string;
  payouts_enabled: boolean;
  charges_enabled: boolean;
  details_submitted: boolean;
  created_at: Date;
  updated_at: Date;
}
