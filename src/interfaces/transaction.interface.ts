import { TRANSACTION_STATUS } from '_app/enums';

export interface TipTransaction {
  _id?: string;
  amount: number;
  fee: number;
  currency: String;
  sender: string;
  receiverType: string;
  receiver: string;
  transaction: string;
  paymentMethod: string;
  status: TRANSACTION_STATUS;
  createdAt: Date;
  updatedAt: Date;
}

export interface GiftTransaction {
  _id?: string;
  amount: number;
  fee: number;
  currency: string;
  gift: string;
  sender: string;
  receiverType: string;
  receiver: string;
  transaction: string;
  paymentMethod: string;
  status: TRANSACTION_STATUS;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  _id?: string;
  bolt: number;
  amount: number;
  fee: number;
  currencyType: string;
  currency: string;
  sender: string;
  receiverType: string;
  receiver: string;
  directToType: string;
  directTo: string;
  transaction: string;
  paymentMethod: string;
  status: TRANSACTION_STATUS;
  createdAt: Date;
  updatedAt: Date;
}
