import * as mongoose from 'mongoose';

import { RadioStationFollow } from '../interfaces';

const radioStationFollowSchema = new mongoose.Schema(
  {
    radioStation: { type: mongoose.Schema.Types.ObjectId, ref: 'radio_station' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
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
  },
);

radioStationFollowSchema.set('timestamps', true);

const radioStationFollowModel = mongoose.model<RadioStationFollow & mongoose.Document>(
  'radio_station_follow',
  radioStationFollowSchema,
);

// radioStationFollowModel.createIndexes();

export default radioStationFollowModel;
