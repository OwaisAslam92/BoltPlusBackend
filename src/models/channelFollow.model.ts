import * as mongoose from 'mongoose';

import { ChannelFollow } from '../interfaces';

const channelFollowSchema = new mongoose.Schema(
  {
    channel: { type: mongoose.Schema.Types.ObjectId, ref: 'channel' },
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

channelFollowSchema.set('timestamps', true);

const channelFollowModel = mongoose.model<ChannelFollow & mongoose.Document>('channel_follow', channelFollowSchema);

// channelFollowModel.createIndexes();

export default channelFollowModel;
