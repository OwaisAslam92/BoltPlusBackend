export enum TRANSACTION_STATUS {
  INITIALIZED = 'initialized',
  SUCCEEDED = 'succeeded',
  PENDING = 'pending',
  PROCESSING = 'processing',
  FAILED = 'failed',
  CANCELED = 'canceled',
  BLOCKED = 'blocked',
}

export enum PAYOUT_TRANSACTION_STATUS {
  REQUESTED = 'requested',
  SUCCEEDED = 'succeeded',
  PENDING = 'pending',
  FAILED = 'failed',
  BLOCKED = 'blocked',
}

export enum PAYMENT_METHOD {
  BINANCE = 'binance_transaction',
  BOLTX = 'boltx_transaction',
  TELENOR = 'telenor_transaction',
  STRIPE = 'stripe_transaction',
}

export enum PAYOUT_METHOD {
  BINANCE = 'binance_payout_transaction',
  BOLTX = 'boltx_payout_transaction',
  TELENOR = 'telenor_payout_transaction',
  STRIPE = 'stripe_payout_transaction',
}

export enum CURRENCY_TYPE {
  FIAT = 'FIAT',
  CRYPTO = 'CRYPTO',
}

export enum RECEIVER_TYPE {
  CHANNEL = 'channel',
  NFT_PROFILE = 'nft_profile',
  USER = 'user',
}

export enum DIRECT_TO_TYPE {
  STREAM_FEED = 'stream_feed',
  NFT_FEED = 'nft_feed',
}

export enum TRANSACTION_TYPE {
  BINANCE = 'binance',
  STRIPE = 'stripe',
  BOLTX = 'boltx',
  TELENOR = 'telenor',
}
