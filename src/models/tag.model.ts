import * as mongoose from 'mongoose';

import { mongoosastic, mongoosasticPluginOptions } from '_app/config';

import { Tag } from '../interfaces';

const tagSchema = new mongoose.Schema(
  {
    name: { type: mongoose.Schema.Types.String, es_indexed: true, unique: true },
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

tagSchema.index({ name: 1 });

tagSchema.plugin(mongoosastic, mongoosasticPluginOptions);

const tagModel = mongoose.model<Tag & mongoose.Document>('tag', tagSchema);

export default tagModel;
