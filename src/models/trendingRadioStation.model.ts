import * as mongoose from 'mongoose';

import { STATUS } from '_app/enums';

import { TrendingRadioStation } from '../interfaces';

const schema = new mongoose.Schema(
  {
    radioStation: { type: mongoose.Schema.Types.ObjectId, ref: 'radio_station' },
    order: Number,
    status: { type: mongoose.Schema.Types.String, enum: STATUS, default: STATUS.ACTIVE },
    createdAt: Date,
    updatedAt: Date,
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
    autoIndex: true,
  },
);

schema.set('timestamps', true);

schema.index({ radioStation: 1, order: 1 });

const trendingRadioStationModel = mongoose.model<TrendingRadioStation & mongoose.Document>(
  'trending_radio_station',
  schema,
);

export default trendingRadioStationModel;
