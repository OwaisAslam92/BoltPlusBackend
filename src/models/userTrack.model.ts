import * as mongoose from 'mongoose';

import { UserTrack } from '_app/interfaces/userTrack.interface';

const userTracksSchema = new mongoose.Schema(
  {
    object: { type: mongoose.Schema.Types.ObjectId, ref: 'userTrackObject' },
    device: { type: String, ref: 'device' },
    metadata: Object,
    product: String,
    session: String,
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

userTracksSchema.set('timestamps', true);

// userTracksSchema.index({ object: 1, product: 1, device: 1, session: 1, createdAt: 1 });

const userTrackModel = mongoose.model<UserTrack & mongoose.Document>('userTrack', userTracksSchema);

// userTrackModel.createIndexes();

export default userTrackModel;
