import { STATUS } from '_app/enums';

export interface PayoutTransaction {
  _id?: string;
  requesterType: string;
  requester: string;
  amount: number;
  transaction: string;
  payoutMethod: string;
  status: STATUS;
  createdAt: Date;
  updatedAt: Date;
}
