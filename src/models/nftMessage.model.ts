import * as mongoose from 'mongoose';

import { MESSAGE_TYPE } from '_app/enums/socket.enum';

import { NftMessage } from '../interfaces';

const nftMessageSchema = new mongoose.Schema(
  {
    nft: { type: mongoose.Schema.Types.ObjectId, ref: 'nft_profile' },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    type: { type: String, enum: MESSAGE_TYPE },
    media: String,
    message: String,
    draftContent: String,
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

nftMessageSchema.set('timestamps', true);

const nftMessageModel = mongoose.model<NftMessage & mongoose.Document>('nft_message', nftMessageSchema);

// nftMessageModel.createIndexes();

export default nftMessageModel;
