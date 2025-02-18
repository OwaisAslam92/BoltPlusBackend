import * as mongoose from 'mongoose';

import { Event } from '../interfaces';

const eventSchema = new mongoose.Schema(
  {
    title: String,
    link: String, // This is link for advertising source
    description: String,
    assetType: { type: String, enum: ['image', 'video'] },
    assetUrl: String, // This is link for advertising content image or video
    status: String,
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

eventSchema.set('timestamps', true);

eventSchema.index({ title: 1, link: 1, description: 1, assetUrl: 1 });

const eventModel = mongoose.model<Event & mongoose.Document>('event', eventSchema);

export default eventModel;
