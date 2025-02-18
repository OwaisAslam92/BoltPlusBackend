import * as mongoose from 'mongoose';

import { CAROUSEL_CONTENT_TYPE, CAROUSEL_SOURCE_TYPE } from '_app/enums';

import { Carousel } from '../interfaces';

const carouselSchema = new mongoose.Schema(
  {
    title: String,
    contentType: {
      type: String,
      required: true,
      enum: CAROUSEL_CONTENT_TYPE,
    },
    content: String,
    sourceType: {
      type: String,
      enum: CAROUSEL_SOURCE_TYPE,
      required: true,
    },
    source: { type: mongoose.Schema.Types.ObjectId, refPath: 'sourceType', required: true },
    order: {
      type: Number,
      unique: true,
    },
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

carouselSchema.set('timestamps', true);

// carouselSchema.index({ order: 1, status: 1 });

const carouselModel = mongoose.model<Carousel & mongoose.Document>('carousel', carouselSchema);

// carouselModel.createIndexes();

export default carouselModel;
