import * as mongoose from 'mongoose';

import { StreamMuteTime } from '_app/enums';

import { StreamSession } from '../interfaces';

const muteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
  time: { type: String, enum: StreamMuteTime },
});

const schema = new mongoose.Schema(
  {
    mutes: [muteSchema],
    streamer: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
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

schema.index({ moderators: 1 });

const streamSessionModel = mongoose.model<StreamSession & mongoose.Document>('stream_session', schema);

export default streamSessionModel;
