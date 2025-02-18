import * as mongoose from 'mongoose';

import { STATUS } from '../enums';
import { CHANNEL_SOURCE_TYPE, CHANNEL_STREAM_PROTOCOL } from '../enums/channel.enum';
import { Channel } from '../interfaces';

const channelSchema = new mongoose.Schema(
  {
    title: String,
    subtitle: String,
    description: String,
    languages: [String],
    countries: [String],
    logo: String,
    thumbnail: String,
    coverImage: String,
    url: String,
    epg: String,
    epgTimezone: Number,
    closedCaptions: [{ languageCode: String, languageUrl: String, languageLabel: String }],
    sourceUrl: String,
    youtubeFormat: String,
    channelId: { type: String, index: { unique: true } },
    streamKey: String,
    twitterId: String,
    instagramId: String,
    discordId: String,
    website: String,
    isLive: { type: Boolean, default: false },
    isPremium: { type: Boolean, default: false },
    isOnTV: { type: Boolean, default: false },
    isOnWeb: { type: Boolean, default: true },
    isOnMobile: { type: Boolean, default: true },
    protocol: { type: String, enum: CHANNEL_STREAM_PROTOCOL },
    sourceType: { type: String, enum: CHANNEL_SOURCE_TYPE },
    enableChat: { type: Boolean, detault: true },
    enableTip: { type: Boolean, default: true },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'channel_category' }],
    subCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'sub_category' }],
    tags: [{ type: String, ref: 'tag' }],
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    status: { type: String, default: STATUS.ACTIVE },
    tvBackgroundColor: String,
    admobAndroid: String,
    admobIos: String,
    advertisement: { type: mongoose.Schema.Types.ObjectId, ref: 'advertisement' },
    restrictedCountries: [String],
    availableCountries: [String],
    createdAt: Date,
    updatedAt: Date,
    orderInCategory: Number,
    videos: [{ type: mongoose.Schema.Types.ObjectId, ref: 'video' }],
    vods: [{ type: mongoose.Schema.Types.ObjectId, ref: 'vod' }],
    liveOrder: { type: mongoose.Schema.Types.Number },
    transmitPrefix: { type: mongoose.Schema.Types.String, default: '' },
    enableTransmitAd: { type: mongoose.Schema.Types.Boolean, default: false },
    backupUrl: { type: mongoose.Schema.Types.String },
    views: { type: mongoose.Schema.Types.Number, default: 0 },
    tvRating: { type: mongoose.Schema.Types.String },
    tvContentLabels: [String],
    parental: { type: Boolean, default: false },
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

channelSchema.set('timestamps', true);

channelSchema.virtual('followers', {
  ref: 'channel_follow',
  localField: '_id',
  foreignField: 'channel',
  count: true,
});

const autoPopulate = function (next: any) {
  this.populate('followers');
  next();
};

channelSchema.pre('findOne', autoPopulate).pre('find', autoPopulate);

channelSchema.index({ _id: 1, channelId: 1, streamKey: 1 }, { unique: true });
channelSchema.index({ liveOrder: 1, updateAt: 1, isLive: 1, sourceType: 1 });

const channelModel = mongoose.model<Channel & mongoose.Document>('channel', channelSchema);

export default channelModel;
