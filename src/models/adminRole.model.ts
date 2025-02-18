import * as mongoose from 'mongoose';

import { AdminRole } from '../interfaces';

const adminRoleSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    permissions: [{ type: mongoose.Types.ObjectId, ref: 'permission' }],
    editable: { type: Boolean, default: false },
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
      versionKey: false,
      transform: function (doc: any, ret: any) {
        delete ret._id;
      },
    },
  },
);

adminRoleSchema.virtual('users', {
  ref: 'admin',
  localField: '_id',
  foreignField: 'adminRole',
});

const adminRoleModel = mongoose.model<AdminRole & mongoose.Document>('admin_role', adminRoleSchema);

export default adminRoleModel;
