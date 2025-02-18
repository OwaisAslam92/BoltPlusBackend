import * as mongoose from 'mongoose';

import { PERMISSION_TYPE } from '_app/enums';

import { Permission } from '../interfaces';

const permissionSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    slug: { type: String, unique: true },
    group: String,
    type: { type: String, enum: PERMISSION_TYPE, default: PERMISSION_TYPE.ADMIN },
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

const permissionModel = mongoose.model<Permission & mongoose.Document>('permission', permissionSchema);

export default permissionModel;
