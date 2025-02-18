import { SchemaOptions } from 'mongoose';

export const baseSchemaOptions: SchemaOptions = {
  toJSON: {
    virtuals: true,
    getters: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
      delete ret._id;
    },
  },
  timestamps: true,
};

export const baseConstSchema: SchemaOptions = {
  ...baseSchemaOptions,
  timestamps: false,
};
