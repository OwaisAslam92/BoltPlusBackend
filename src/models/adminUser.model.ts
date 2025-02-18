import * as mongoose from 'mongoose';

import { STATUS } from '_app/enums';
import { AdminUser } from '_app/interfaces';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, unique: true },
    firstName: String,
    lastName: String,
    role: { type: mongoose.Schema.Types.ObjectId, ref: 'admin_role' },
    password: {
      type: String,
      get: (): undefined => undefined,
    },
    status: { type: String, enum: STATUS },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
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

userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.set('timestamps', true);

// userSchema.index({ email: "text", firstName: "text", lastName: "text" });

const adminUserModel = mongoose.model<AdminUser & mongoose.Document>('admin', userSchema);

// adminUserModel.createIndexes();

export default adminUserModel;
