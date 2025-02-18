import * as mongoose from 'mongoose';

import { MESSAGE_TYPE } from '_app/enums/socket.enum';

import { ChannelMessage } from '../interfaces';

const channelMessageSchema = new mongoose.Schema(
  {
    channel: { type: mongoose.Schema.Types.ObjectId, ref: 'channel' },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    type: { type: String, enum: MESSAGE_TYPE },
    media: String,
    message: String,
    draftContent: String,
    giphy: Object,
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

channelMessageSchema.set('timestamps', true);

const channelMessageModel = mongoose.model<ChannelMessage & mongoose.Document>('channel_message', channelMessageSchema);

// channelMessageModel.createIndexes();

export default channelMessageModel;
