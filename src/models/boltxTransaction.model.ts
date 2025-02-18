import * as mongoose from 'mongoose';

import { BOLTX_TRANSACTION_STATUS } from '_app/enums/boltXTransactionStatus.enum';
import { BoltXTransaction } from '_app/interfaces/boltxTransaction.interface';

const boltxTransactionSchema = new mongoose.Schema(
  {
    prepayId: String,
    status: { type: String, default: BOLTX_TRANSACTION_STATUS.INITIALIZED },
    createdAt: Date,
    updatedAt: Date,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

boltxTransactionSchema.set('timestamps', true);

// binanceTransactionSchema.index({ gift: 1, prepayId: 1, sender: 1, receiver: 1, status: 1 });

const boltxTransactionModel = mongoose.model<BoltXTransaction & mongoose.Document>(
  'boltx_transaction',
  boltxTransactionSchema,
);

// boltxTransactionModel.createIndexes();

export default boltxTransactionModel;
