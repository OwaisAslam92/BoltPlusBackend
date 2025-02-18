import { COIN_TRANSACTION_HISOTRY, COIN_TYPE } from '_app/enums';

export interface CoinTransactionHistory {
  type: COIN_TRANSACTION_HISOTRY;
  amount: number;
  date: Date;
  details?: string;
}

export interface Coin {
  coinType: COIN_TYPE;
  amount: number;
  transactionHistory: CoinTransactionHistory[];
}

export interface Balance {
  _id?: string;
  userId: string;
  coins: Coin[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CoinTransaction {
  _id: string;
  balanceId: string;
  coinType: COIN_TYPE;
  amount: number;
  details?: string;
  createdAt?: string;
  updatedAt?: string;
}
