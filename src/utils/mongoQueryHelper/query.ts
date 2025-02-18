import mongoose, { AnyObject, isObjectIdOrHexString } from 'mongoose';

import { REACTION_TYPE } from '_app/enums';

import { FACETS, LOOK_UPS, PROJECTIONS } from './';
import { USER_ONLY_FOLLOWED } from './lookups';

export const StreamFeedDetailQuery = (feedId: string, userId: string): mongoose.PipelineStage[] => [
  { $match: { processing: { $ne: true }, _id: new mongoose.Types.ObjectId(feedId) } },
  { ...LOOK_UPS.FEED_CREATOR },
  { $unwind: '$creator' },
  { ...LOOK_UPS.REBOLT_FEED(userId, true) },
  { $unwind: { path: '$reboltFeed', preserveNullAndEmptyArrays: true } },
  { ...LOOK_UPS.STREAM_FEED_REWIND },
  { $unwind: { path: '$rewind', preserveNullAndEmptyArrays: true } },
  { ...LOOK_UPS.STREAM_FEED_COMMENTS(userId) },
  { ...LOOK_UPS.STREAM_FEED_COMMENT_COUNT },
  { ...LOOK_UPS.STREAM_FEED_REACTIONS(userId) },
  { ...LOOK_UPS.STREAM_FEED_REACTION_COUNT },
  {
    $unwind: {
      path: '$reactionCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.REBOLT_FEED_COUNT },
  { ...LOOK_UPS.FEED_BOLTS },
  { ...LOOK_UPS.FEED_BOLT_COUNT },
  {
    $unwind: {
      path: '$boltCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...PROJECTIONS.FEED_PROJECTION },
  { $limit: 1 },
];

export const StreamFeedsQuery = (page: number, limit: number, userId: string): mongoose.PipelineStage[] => [
  { $match: { processing: { $ne: true } } },
  { ...LOOK_UPS.FEED_CREATOR },
  { $unwind: '$creator' },
  { ...LOOK_UPS.REBOLT_FEED(userId) },
  { $unwind: { path: '$reboltFeed', preserveNullAndEmptyArrays: true } },
  // { ...LOOK_UPS.STREAM_FEED_COMMENTS_POPULAR_ORDER(userId) },
  { ...LOOK_UPS.STREAM_FEED_COMMENT_COUNT },
  { ...LOOK_UPS.STREAM_FEED_REACTIONS(userId) },
  { ...LOOK_UPS.STREAM_FEED_REACTION_COUNT },
  {
    $unwind: {
      path: '$reactionCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.REBOLT_FEED_COUNT },
  { ...LOOK_UPS.FEED_BOLTS },
  { ...LOOK_UPS.FEED_BOLT_COUNT },
  {
    $unwind: {
      path: '$boltCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...PROJECTIONS.FEED_PROJECTION },
  { $sort: { createdAt: -1 } },
  { ...FACETS.pagination(page, limit) },
];

export const StreamFeedByUserQuery = (
  page: number,
  limit: number,
  userId: string,
  ownerId: string,
): mongoose.PipelineStage[] => [
  { $match: { processing: { $ne: true }, creator: new mongoose.Types.ObjectId(ownerId) } },
  { ...LOOK_UPS.FEED_CREATOR },
  { $unwind: '$creator' },
  { ...LOOK_UPS.REBOLT_FEED(userId) },
  { $unwind: { path: '$reboltFeed', preserveNullAndEmptyArrays: true } },
  { ...LOOK_UPS.STREAM_FEED_REWIND },
  { $unwind: { path: '$rewind', preserveNullAndEmptyArrays: true } },
  { ...LOOK_UPS.STREAM_FEED_COMMENTS(userId) },
  { ...LOOK_UPS.STREAM_FEED_COMMENT_COUNT },
  { ...LOOK_UPS.STREAM_FEED_REACTIONS(userId) },
  { ...LOOK_UPS.STREAM_FEED_REACTION_COUNT },
  {
    $unwind: {
      path: '$reactionCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.REBOLT_FEED_COUNT },
  { ...LOOK_UPS.FEED_BOLTS },
  { ...LOOK_UPS.FEED_BOLT_COUNT },
  {
    $unwind: {
      path: '$boltCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...PROJECTIONS.FEED_PROJECTION },
  { $sort: { createdAt: -1 } },
  { ...FACETS.pagination(page, limit) },
];

export const StreamFeedByUserQueryWithFilter = (
  page: number = 1,
  limit: number = 20,
  creatorId: string,
  userId: string,
  dateFilter: AnyObject,
  sort: AnyObject,
): mongoose.PipelineStage[] => [
  { $match: { processing: { $ne: true }, creator: new mongoose.Types.ObjectId(creatorId), ...dateFilter } },
  { ...LOOK_UPS.FEED_CREATOR },
  { $unwind: '$creator' },
  { ...LOOK_UPS.REBOLT_FEED(creatorId) },
  { $unwind: { path: '$reboltFeed', preserveNullAndEmptyArrays: true } },
  { ...LOOK_UPS.STREAM_FEED_REWIND },
  { $unwind: { path: '$rewind', preserveNullAndEmptyArrays: true } },
  { ...LOOK_UPS.STREAM_FEED_COMMENT_COUNT },
  { ...LOOK_UPS.STREAM_FEED_REACTIONS(userId) },
  { ...LOOK_UPS.STREAM_FEED_REACTION_COUNT },
  {
    $unwind: {
      path: '$reactionCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.REBOLT_FEED_COUNT },
  { ...LOOK_UPS.FEED_BOLTS },
  { ...LOOK_UPS.FEED_BOLT_COUNT },
  {
    $unwind: {
      path: '$boltCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.USER_IMPRESSION_COUNT },
  {
    $project: {
      ...PROJECTIONS.FEED_PROJECTION['$project'],
      impressions: { $size: '$impressions' },
    },
  },
  { $sort: { ...sort, createdAt: -1 } },
  { ...FACETS.pagination(page, limit) },
];

export const StreamFeedCommentsQuery = (
  userId: string,
  feedId: string,
  limit: number = 3,
  lastId?: string,
): mongoose.PipelineStage[] => [
  {
    $match: lastId
      ? {
          processing: { $ne: true },
          feed: new mongoose.Types.ObjectId(feedId),
          parentComment: { $exists: false },
          _id: { $lt: new mongoose.Types.ObjectId(lastId) },
        }
      : {
          processing: { $ne: true },
          feed: new mongoose.Types.ObjectId(feedId),
          parentComment: { $exists: false },
        },
  },
  { ...LOOK_UPS.FEED_CREATOR },
  { $unwind: '$creator' },
  { ...LOOK_UPS.STREAM_FEED_COMMENT_REPLIES(userId) },
  { ...LOOK_UPS.STREAM_FEED_COMMENT_REPLIES_COUNT },
  { ...LOOK_UPS.STREAM_FEED_COMMENT_REACTIONS(userId) },
  { ...LOOK_UPS.STREAM_FEED_COMMENT_REACTION_COUNT },
  {
    $unwind: {
      path: '$reactionCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...PROJECTIONS.FEED_COMMENT_PROJECTION },
  { $sort: { createdAt: -1 } },
  { $limit: limit },
];

export const StreamFeedCommentRepliesQuery = (
  userId: string,
  feedId: string,
  commentId: string,
  limit: number = 3,
  lastId?: string,
): mongoose.PipelineStage[] => [
  {
    $match: lastId
      ? {
          processing: { $ne: true },
          feed: new mongoose.Types.ObjectId(feedId),
          parentComment: new mongoose.Types.ObjectId(commentId),
          _id: { $lt: new mongoose.Types.ObjectId(lastId) },
        }
      : {
          processing: { $ne: true },
          feed: new mongoose.Types.ObjectId(feedId),
          parentComment: new mongoose.Types.ObjectId(commentId),
        },
  },
  { ...LOOK_UPS.FEED_CREATOR },
  { $unwind: '$creator' },
  { ...LOOK_UPS.STREAM_FEED_COMMENT_REACTIONS(userId) },
  { ...LOOK_UPS.STREAM_FEED_COMMENT_REACTION_COUNT },
  {
    $unwind: {
      path: '$reactionCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...PROJECTIONS.FEED_COMMENT_REPLY_PROJECTION },
  { $limit: limit },
];

export const StreamFeedReactionUsersQuery = (feedId: string, type: REACTION_TYPE): mongoose.PipelineStage[] => [
  {
    $match: {
      feed: new mongoose.Types.ObjectId(feedId),
      type,
    },
  },
  { ...LOOK_UPS.FEED_REACTION_USER },
  { $unwind: '$user' },
  { ...PROJECTIONS.FEED_REACTION_USER_PROJECTION },
];

export const StreamFeedCommentReactionUsersQuery = (
  commentId: string,
  type: REACTION_TYPE,
): mongoose.PipelineStage[] => [
  {
    $match: {
      comment: new mongoose.Types.ObjectId(commentId),
      type,
    },
  },
  { ...LOOK_UPS.FEED_REACTION_USER },
  { $unwind: '$user' },
  { ...PROJECTIONS.FEED_REACTION_USER_PROJECTION },
];

// NFT Feeds

export const NFTFeedsQuery = (
  page: number,
  limit: number,
  communityId: string | undefined,
  userId: string,
): mongoose.PipelineStage[] => [
  {
    $match: communityId
      ? { community: new mongoose.Types.ObjectId(communityId), processing: { $ne: true } }
      : { processing: { $ne: true } },
  },
  { ...LOOK_UPS.FEED_CREATOR },
  { $unwind: '$creator' },
  { ...LOOK_UPS.NFT_COMMUNITY },
  { $unwind: '$community' },
  // { ...LOOK_UPS.NFT_FEED_COMMENTS_POPULAR_ORDER(userId) },
  { ...LOOK_UPS.NFT_FEED_COMMENT_COUNT },
  { ...LOOK_UPS.NFT_FEED_REACTIONS(userId) },
  { ...LOOK_UPS.NFT_FEED_REACTION_COUNT },
  {
    $unwind: {
      path: '$reactionCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.FEED_BOLTS },
  { ...LOOK_UPS.FEED_BOLT_COUNT },
  {
    $unwind: {
      path: '$boltCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...PROJECTIONS.FEED_PROJECTION },
  { $sort: { createdAt: -1 } },
  { ...FACETS.pagination(page, limit) },
];

export const NFTFeedDetailQuery = (feedId: string, userId: string): mongoose.PipelineStage[] => [
  { $match: { processing: { $ne: true }, _id: new mongoose.Types.ObjectId(feedId) } },
  { ...LOOK_UPS.FEED_CREATOR },
  { $unwind: '$creator' },
  { ...LOOK_UPS.NFT_FEED_COMMENTS(userId) },
  { ...LOOK_UPS.NFT_FEED_COMMENT_COUNT },
  { ...LOOK_UPS.NFT_FEED_REACTIONS(userId) },
  { ...LOOK_UPS.NFT_FEED_REACTION_COUNT },
  {
    $unwind: {
      path: '$reactionCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.FEED_BOLTS },
  { ...LOOK_UPS.FEED_BOLT_COUNT },
  {
    $unwind: {
      path: '$boltCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...PROJECTIONS.FEED_PROJECTION },
  { $limit: 1 },
];

export const NFTFeedCommentsQuery = (
  userId: string,
  feedId: string,
  limit: number = 3,
  lastId?: string,
): mongoose.PipelineStage[] => [
  {
    $match: lastId
      ? {
          processing: { $ne: true },
          feed: new mongoose.Types.ObjectId(feedId),
          parentComment: { $exists: false },
          _id: { $lt: new mongoose.Types.ObjectId(lastId) },
        }
      : {
          processing: { $ne: true },
          feed: new mongoose.Types.ObjectId(feedId),
          parentComment: { $exists: false },
        },
  },
  { ...LOOK_UPS.FEED_CREATOR },
  { $unwind: '$creator' },
  { ...LOOK_UPS.NFT_FEED_COMMENT_REPLIES(userId) },
  { ...LOOK_UPS.NFT_FEED_COMMENT_REPLIES_COUNT },
  { ...LOOK_UPS.NFT_FEED_COMMENT_REACTIONS(userId) },
  { ...LOOK_UPS.NFT_FEED_COMMENT_REACTION_COUNT },
  {
    $unwind: {
      path: '$reactionCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...PROJECTIONS.FEED_COMMENT_PROJECTION },
  { $sort: { createdAt: -1 } },
  { $limit: limit },
];

export const NFTFeedCommentRepliesQuery = (
  userId: string,
  feedId: string,
  commentId: string,
  limit: number = 3,
  lastId?: string,
): mongoose.PipelineStage[] => [
  {
    $match: lastId
      ? {
          processing: { $ne: true },
          feed: new mongoose.Types.ObjectId(feedId),
          parentComment: new mongoose.Types.ObjectId(commentId),
          _id: { $lt: new mongoose.Types.ObjectId(lastId) },
        }
      : {
          processing: { $ne: true },
          feed: new mongoose.Types.ObjectId(feedId),
          parentComment: new mongoose.Types.ObjectId(commentId),
        },
  },
  { ...LOOK_UPS.FEED_CREATOR },
  { $unwind: '$creator' },
  { ...LOOK_UPS.NFT_FEED_COMMENT_REACTIONS(userId) },
  { ...LOOK_UPS.NFT_FEED_COMMENT_REACTION_COUNT },
  {
    $unwind: {
      path: '$reactionCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...PROJECTIONS.FEED_COMMENT_REPLY_PROJECTION },
  { $limit: limit },
];

// Channel

export const ChannelQuery = (channelId: string): mongoose.PipelineStage[] => [
  { $match: isObjectIdOrHexString(channelId) ? { _id: new mongoose.Types.ObjectId(channelId) } : { channelId } },
  { ...LOOK_UPS.ADVERTISEMENT },
  {
    $unwind: {
      path: '$advertisement',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.DIRECT_TO_BOLT_COUNT },
  {
    $unwind: {
      path: '$boltCount',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...PROJECTIONS.CHANNEL_PROJECTION },
  { $sort: { createdAt: -1 } },
];

// Profile

export const ProfileQuery = (userId: string, currentUserId?: string): mongoose.PipelineStage[] => [
  { $match: isObjectIdOrHexString(userId) ? { _id: new mongoose.Types.ObjectId(userId) } : { username: userId } },
  { ...LOOK_UPS.PROFILE },
  {
    $unwind: {
      path: '$profile',
      preserveNullAndEmptyArrays: true,
    },
  },
  {
    $addFields: { 'profile.id': '$profile._id' },
  },
  { ...LOOK_UPS.STREAM_PROFILE },
  {
    $unwind: {
      path: '$streamProfile',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.STREAM_SESSION },
  {
    $unwind: {
      path: '$streamSession',
      preserveNullAndEmptyArrays: true,
    },
  },
  {
    $addFields: { 'streamProfile.id': '$streamProfile._id' },
  },
  { ...LOOK_UPS.NFT_PROFILE },
  {
    $unwind: {
      path: '$nftProfile',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.USER_FOLLOWERS },
  {
    $unwind: {
      path: '$followers',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.USER_FOLLOWING },
  {
    $unwind: {
      path: '$following',
      preserveNullAndEmptyArrays: true,
    },
  },
  {
    ...LOOK_UPS.USER_FOLLOWED(currentUserId),
  },
  { ...PROJECTIONS.USER_PROJECTION },
  { $sort: { createdAt: -1 } },
];

// Users

export const UserFollowersQuery = (
  page: number,
  limit: number,
  userId: string,
  currentUserId: string,
  dateFilter: AnyObject,
  sort: AnyObject,
): mongoose.PipelineStage[] => [
  { ...USER_ONLY_FOLLOWED(userId, 'myFan', dateFilter) },
  { $unwind: '$myFan' },
  { ...LOOK_UPS.USER_FOLLOWERS },
  {
    $unwind: {
      path: '$followers',
      preserveNullAndEmptyArrays: true,
    },
  },
  { ...LOOK_UPS.USER_FOLLOWING },
  {
    $unwind: {
      path: '$following',
      preserveNullAndEmptyArrays: true,
    },
  },
  {
    ...LOOK_UPS.USER_FOLLOWED(currentUserId),
  },
  { ...PROJECTIONS.USER_PROJECTION },
  { $sort: { ...sort, createdAt: -1 } },
  { ...FACETS.pagination(page, limit) },
];
