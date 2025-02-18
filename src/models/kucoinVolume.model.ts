import * as mongoose from 'mongoose';

import { KucoinVolume } from '../interfaces';

const kucoinVolumeSchema = new mongoose.Schema(
  {
    apiKey: String,
    symbol: String,
    tradeId: String,
    sizeInBase: Number,
    sizeInAsset: Number,
    buyPrice: Number,
    sellPrice: Number,
    completed_at: String,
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

kucoinVolumeSchema.set('timestamps', true);

kucoinVolumeSchema.index({ apiKey: 1, symbol: 1 }, { unique: true });

const kucoinVolumeModel = mongoose.model<KucoinVolume & mongoose.Document>('kucoin_volume', kucoinVolumeSchema);

export default kucoinVolumeModel;
