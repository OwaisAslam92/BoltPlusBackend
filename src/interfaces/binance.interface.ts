import {
  BINANCE_PAYOUT_BIZ_SCENE,
  BINANCE_PAYOUT_METHOD,
  BINANCE_PAYOUT_TRANSFER_STATUS,
  BINANCE_PAYOUT_TYPE,
  BINANCE_TRANSACTION_STATUS,
} from '_app/enums/binance.enum';

export interface BinancePayoutTransaction {
  _id?: string;
  requestId: string;
  bizScene: BINANCE_PAYOUT_BIZ_SCENE;
  batchName: string;
  currency: string;
  totalAmount: number;
  totalNumber: number;
  transferDetailList: [
    {
      merchantSendId: string;
      transferAmount: number;
      receiveType: BINANCE_PAYOUT_TYPE;
      transferMethod: BINANCE_PAYOUT_METHOD;
      receiver: string;
      remark: string;
      status: BINANCE_PAYOUT_TRANSFER_STATUS;
    },
  ];
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BinanceTransaction {
  _id?: string;
  prepayId: string;
  status: BINANCE_TRANSACTION_STATUS;
  createdAt: Date;
  updatedAt: Date;
}

export interface BinanceWebhook {
  _id?: string;
  bizType: string;
  data: string;
  bizId: string;
  bizStatus: string;
  headers: object;
  createdAt: Date;
  updatedAt: Date;
}
