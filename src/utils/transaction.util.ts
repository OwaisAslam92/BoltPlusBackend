import { PAYMENT_METHOD, PAYOUT_METHOD, TRANSACTION_TYPE } from '_app/enums';

export const TranactionTypeMap: { [key in PAYMENT_METHOD]: TRANSACTION_TYPE } = {
  [PAYMENT_METHOD.BINANCE]: TRANSACTION_TYPE.BINANCE,
  [PAYMENT_METHOD.STRIPE]: TRANSACTION_TYPE.STRIPE,
  [PAYMENT_METHOD.BOLTX]: TRANSACTION_TYPE.BOLTX,
  [PAYMENT_METHOD.TELENOR]: TRANSACTION_TYPE.TELENOR,
};

export const QueryTypeTranactionMap: { [key in TRANSACTION_TYPE]: PAYMENT_METHOD } = {
  [TRANSACTION_TYPE.BINANCE]: PAYMENT_METHOD.BINANCE,
  [TRANSACTION_TYPE.STRIPE]: PAYMENT_METHOD.STRIPE,
  [TRANSACTION_TYPE.BOLTX]: PAYMENT_METHOD.BOLTX,
  [TRANSACTION_TYPE.TELENOR]: PAYMENT_METHOD.TELENOR,
};

export const TranactionWithdrawTypeMap: { [key in PAYOUT_METHOD]: TRANSACTION_TYPE } = {
  [PAYOUT_METHOD.BINANCE]: TRANSACTION_TYPE.BINANCE,
  [PAYOUT_METHOD.STRIPE]: TRANSACTION_TYPE.STRIPE,
  [PAYOUT_METHOD.BOLTX]: TRANSACTION_TYPE.BOLTX,
  [PAYOUT_METHOD.TELENOR]: TRANSACTION_TYPE.TELENOR,
};

export const QueryTypeTranactionWithdrawMap: { [key in TRANSACTION_TYPE]: PAYOUT_METHOD } = {
  [TRANSACTION_TYPE.BINANCE]: PAYOUT_METHOD.BINANCE,
  [TRANSACTION_TYPE.STRIPE]: PAYOUT_METHOD.STRIPE,
  [TRANSACTION_TYPE.BOLTX]: PAYOUT_METHOD.BOLTX,
  [TRANSACTION_TYPE.TELENOR]: PAYOUT_METHOD.TELENOR,
};

export const mapEarningTotal = (items: Array<any>) => {
  const data: { [key in TRANSACTION_TYPE]: number } = {
    binance: 0,
    stripe: 0,
    boltx: 0,
    telenor: 0,
  };
  for (const item of items) {
    const key = TranactionTypeMap[item?.paymentMethod as PAYMENT_METHOD];
    if (key && item?.total) {
      data[key] = item?.total;
    }
  }
  return data;
};

export const mapWithdrawTotal = (items: Array<any>) => {
  const data: { [key in TRANSACTION_TYPE]: number } = {
    binance: 0,
    stripe: 0,
    boltx: 0,
    telenor: 0,
  };
  for (const item of items) {
    const key = TranactionWithdrawTypeMap[item?.payoutMethod as PAYOUT_METHOD];
    if (key && item?.total) {
      data[key] = item?.total;
    }
  }
  return data;
};
