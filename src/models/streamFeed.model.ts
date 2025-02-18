import * as mongoose from 'mongoose';

import { FEED_MEDIA_TYPE, REACTION_TYPE, STATUS, TRANSACTION_STATUS } from '../enums';
import { FeedReaction, StreamFeed } from '../interfaces';

const streamFeedSchema = new mongoose.Schema(
  {
    channel: { type: mongoose.Schema.Types.ObjectId, ref: 'channel' },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    reboltFeed: { type: mongoose.Schema.Types.ObjectId, ref: 'stream_feed' },
    rewind: { type: mongoose.Schema.Types.ObjectId, ref: 'stream_record' },
    text: String,
    draftContent: String,
    giphy: Object,
    image: String,
    video: String,
    videoOrigin: String,
    thumbnail: String,
    processing: Boolean,
    status: { type: String, enum: STATUS },
    items: [
      {
        type: { type: String, enum: FEED_MEDIA_TYPE },
        url: String,
        caption: String,
        order: Number,
        videoOrigin: String,
        thumbnail: String,
      },
    ],
    tags: [{ type: mongoose.Schema.Types.String }],
    createdAt: Date,
    updatedAt: Date,
    deleted: Boolean,
    views: { type: mongoose.Schema.Types.Number, default: 0 },
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
      versionKey: true,
      transform: function (doc: any, ret: any) {
        delete ret._id;
      },
    },
    optimisticConcurrency: true,
  },
);

streamFeedSchema.set('timestamps', true);

streamFeedSchema.virtual('comments', {
  ref: 'stream_feed_comment',
  localField: '_id',
  foreignField: 'feed',
});

streamFeedSchema.virtual('commentCount', {
  ref: 'stream_feed_comment',
  localField: '_id',
  foreignField: 'feed',
  count: true,
  match: () => ({ parentComment: { $exists: false } }),
});

streamFeedSchema.virtual('likes', {
  ref: 'stream_feed_reaction',
  localField: '_id',
  foreignField: 'feed',
  count: true,
  match: () => ({ type: REACTION_TYPE.LIKE }),
});

streamFeedSchema
  .virtual('isLiked', {
    ref: 'stream_feed_reaction',
    localField: '_id',
    foreignField: 'feed',
  })
  .get((obj: FeedReaction[]) => obj && obj.length > 0);

streamFeedSchema.virtual('reboltCount', {
  ref: 'stream_feed',
  localField: '_id',
  foreignField: 'reboltFeed',
  count: true,
});

streamFeedSchema.virtual('bolts', {
  ref: 'bolt_transaction',
  localField: '_id',
  foreignField: 'directTo',
  match: () => ({ status: TRANSACTION_STATUS.SUCCEEDED }),
});

streamFeedSchema.virtual('reactionCount', {
  ref: 'stream_feed_reaction',
  localField: '_id',
  foreignField: 'feed',
  count: true,
});

streamFeedSchema.virtual('reactions', {
  ref: 'stream_feed_reaction',
  localField: '_id',
  foreignField: 'feed',
});

streamFeedSchema.index({ creator: 1, createdAt: -1 });
streamFeedSchema.index({ reboltFeed: 1, createdAt: -1 });
streamFeedSchema.index({ rewind: 1, createdAt: -1 });
streamFeedSchema.index({ creator: 1, processing: 1, createdAt: -1 });
streamFeedSchema.index({ createdAt: -1 });
streamFeedSchema.index({ _id: 1, rewind: 1, creator: 1, reboltFeed: 1, createdAt: -1 });
streamFeedSchema.index({ tags: 1 });

const streamFeedModel = mongoose.model<StreamFeed & mongoose.Document>('stream_feed', streamFeedSchema);

// streamFeedModel.createIndexes();

export default streamFeedModel;
