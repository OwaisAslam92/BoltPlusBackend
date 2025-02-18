import * as mongoose from 'mongoose';

const subscribeSchema = new mongoose.Schema(
  {
    email: String,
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

subscribeSchema.set('timestamps', true);

const subscribeModel = mongoose.model<mongoose.Document>('subscribe', subscribeSchema);

export default subscribeModel;
