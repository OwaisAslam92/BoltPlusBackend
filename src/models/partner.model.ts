import * as mongoose from 'mongoose';

import { baseSchemaOptions } from '_app/config/schema';
import { IPartner } from '_app/interfaces';

const schema = new mongoose.Schema(
  {
    name: { type: mongoose.Schema.Types.String },
    slug: { type: mongoose.Schema.Types.String, unique: true },
    description: { type: mongoose.Schema.Types.String },
  },
  baseSchemaOptions,
);

schema.set('timestamps', true);

export const PartnerSchema = schema;

export const PartnerModel = mongoose.model<IPartner & mongoose.Document>('partner', schema);
