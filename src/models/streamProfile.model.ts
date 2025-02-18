import * as mongoose from 'mongoose';

import { STATUS } from '../enums';
import { CHANNEL_SOURCE_TYPE, CHANNEL_STREAM_PROTOCOL } from '../enums/channel.enum';
import { StreamProfile } from '../interfaces';

const streamProfileSchema = new mongoose.Schema(
  {
    title: String,
    thumbnail: String,
    preview: String,
    description: String,
    tags: [{ type: mongoose.Schema.Types.String }],
    url: String,
    hlsUrl: String,
    isPremium: { type: Boolean, default: false },
    isOnTV: { type: Boolean, default: false },
    isOnWeb: { type: Boolean, default: true },
    isOnMobile: { type: Boolean, default: true },
    isLive: { type: Boolean, default: false },
    disableAutoRewindPost: { type: Boolean, default: false },
    tvBackgroundColor: String,
    protocol: { type: String, enum: CHANNEL_STREAM_PROTOCOL, default: CHANNEL_STREAM_PROTOCOL.HLS },
    sourceType: { type: String, enum: CHANNEL_SOURCE_TYPE, default: CHANNEL_SOURCE_TYPE.RTMP },
    enableChat: { type: Boolean, detault: true },
    enableTip: { type: Boolean, default: true },
    languages: [String],
    countries: [String],
    restrictedCountries: [String],
    availableCountries: [String],
    streamKey: String,
    streamEndpoint: String,
    ivsArn: String,
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    status: { type: String, default: STATUS.ACTIVE },
    streamSession: { type: mongoose.Schema.Types.ObjectId, ref: 'stream_session' },
    lastStreamSession: { type: mongoose.Schema.Types.ObjectId, ref: 'stream_session' },
    liveCount: { type: mongoose.Schema.Types.Number },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'sub_category' }],
    private: Boolean,
    privateMembers: [String],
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

streamProfileSchema.set('timestamps', true);

streamProfileSchema.index({ streamKey: 1, user: 1 });
streamProfileSchema.index({ isLive: 1, private: 1 });
streamProfileSchema.index({ user: 1 });
streamProfileSchema.index({ isLive: 1, user: 1 });
streamProfileSchema.index({ isLive: 1, liveCount: -1 });

const streamProfileModel = mongoose.model<StreamProfile & mongoose.Document>('stream_profile', streamProfileSchema);

// channelModel.createIndexes();

export default streamProfileModel;
