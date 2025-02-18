import * as mongoose from 'mongoose';

import { StreamModerator } from '../interfaces';

const schema = new mongoose.Schema(
  {
    streamer: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    assigner: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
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

schema.index({ streamer: 1 });
schema.index({ user: 1 });
schema.index({ streamer: 1, user: 1 }, { unique: true });

const streamModeratorModel = mongoose.model<StreamModerator & mongoose.Document>('stream_moderator', schema);

export default streamModeratorModel;
