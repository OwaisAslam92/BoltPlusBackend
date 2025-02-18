import { BOLTX_TRANSACTION_STATUS } from '_app/enums/boltXTransactionStatus.enum';

export interface BoltXTransaction {
  _id?: string;
  transactionId: string;
  status: BOLTX_TRANSACTION_STATUS;
  createdAt: Date;
  updatedAt: Date;
}
