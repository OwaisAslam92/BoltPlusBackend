import * as mongoose from 'mongoose';

import { STATUS } from '_app/enums';

import { RadioStation } from '../interfaces';

const schema = new mongoose.Schema(
  {
    title: String,
    logo: String,
    description: String,
    languages: Array,
    creator: String,
    status: String,
    categories: Array,
    tags: Array,
    restrictedCountries: Array,
    availableCountries: Array,
    tvBackgroundColor: String,
    createdAt: Date,
    updatedAt: Date,
    url: String,
    cmsId: String,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

schema.set('timestamps', true);

schema.virtual('trending', {
  ref: 'trending_radio_station',
  localField: '_id',
  foreignField: 'radioStation',
  justOne: true,
});

schema.index({ title: 1, status: 1 });

const radioStationModel = mongoose.model<RadioStation & mongoose.Document>('radio_station', schema);

// radioStationModel.createIndexes();

export default radioStationModel;
