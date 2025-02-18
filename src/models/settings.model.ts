import * as mongoose from 'mongoose';

import { Settings } from '_app/interfaces';

const schema = new mongoose.Schema(
  {
    backend: { type: mongoose.Schema.Types.Mixed },
    igdb: { type: mongoose.Schema.Types.Mixed },
    web: { type: mongoose.Schema.Types.Mixed },
    vidaa: { type: mongoose.Schema.Types.Mixed },
    vizio: { type: mongoose.Schema.Types.Mixed },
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

schema.set('timestamps', true);

export const SettingsModel = mongoose.model<Settings & mongoose.Document>('setting', schema);
