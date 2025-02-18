import * as mongoose from 'mongoose';

import { MESSAGE_TYPE } from '_app/enums/socket.enum';

import { StreamMessage } from '../interfaces';

const streamMessageSchema = new mongoose.Schema(
  {
    stream: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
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

streamMessageSchema.set('timestamps', true);
streamMessageSchema.index({ stream: 1, sender: 1, type: 1 });

const streamMessageModel = mongoose.model<StreamMessage & mongoose.Document>('stream_message', streamMessageSchema);

export default streamMessageModel;
