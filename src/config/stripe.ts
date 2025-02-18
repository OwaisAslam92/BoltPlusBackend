export const ENDPOINT_SECRET = 'whsec_5b0d42e89de84e0ac07071439a5eb92fa2ff649618ec16a1b5e63f860473a10b';

export const WEBHOOK_EVENT = {
  PAYMENT_INTENT: {
    AMOUNT_CAPTURABLE_UPDATED: 'payment_intent.amount_capturable_updated',
    CANCELLED: 'payment_intent.canceled',
    CREATED: 'payment_intent.created',
    PARTIALLY_FOUNDED: 'payment_intent.partially_funded',
    PAYMENT_FAILED: 'payment_intent.payment_failed',
    PROCESSING: 'payment_intent.processing',
    REQUIRES_ACTION: 'payment_intent.requires_action',
    SUCCEEDED: 'payment_intent.succeeded',
  },
  ACCOUNT: {
    UPDATED: 'account.updated',
  },
};
