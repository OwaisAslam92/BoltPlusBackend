import mongoose, { AnyObject } from 'mongoose';

import { REACTION_TYPE, TRANSACTION_STATUS } from '_app/enums';

import { FEED_COMMENT_PROJECTION, FEED_COMMENT_REPLY_PROJECTION, FEED_PROJECTION } from './projections';

export const COMMON_USER: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'users',
    as: 'user',
    localField: 'user',
    foreignField: '_id',
  },
};

export const COMMON_PROFILE: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'user_profiles',
    as: 'profile',
    localField: 'user',
    foreignField: 'user',
  },
};

export const FEED_CREATOR: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'users',
    as: 'creator',
    localField: 'creator',
    foreignField: '_id',
  },
};

export const FEED_REACTION_USER: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'users',
    as: 'user',
    localField: 'user',
    foreignField: '_id',
  },
};

export const STREAM_RECORD_CATEGORY: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'sub_categories',
    as: 'categories',
    localField: 'categories',
    foreignField: '_id',
  },
};

export const STREAM_FEED_COMMENT_REPLIES_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'stream_feed_comments',
    as: 'repliesCount',
    let: { reply_id: '$_id' },
    pipeline: [
      {
        $match: {
          $expr: {
            $and: [{ $eq: ['$parentComment', '$$reply_id'] }, { $ne: ['$processing', true] }],
          },
        },
      },
      { $project: { reply_id: 1 } },
    ],
  },
};

export const STREAM_FEED_COMMENT_REPLIES = (userId: string): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'stream_feed_comments',
    as: 'replies',
    let: { comment_id: '$_id' },
    pipeline: [
      {
        $match: {
          $expr: {
            $and: [{ $eq: ['$parentComment', '$$comment_id'] }, { $ne: ['$processing', true] }],
          },
        },
      },
      {
        $lookup: {
          from: 'stream_feed_comment_reactions',
          as: 'reactions',
          let: { comment_id: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$comment', '$$comment_id'] } } },
            { $group: { _id: '$type', reactions: { $push: '$user' }, count: { $sum: 1 } } },
            {
              $addFields: {
                reacted: {
                  $in: [userId, '$reactions'],
                },
              },
            },
            {
              $addFields: {
                reactionOrder: {
                  $indexOfArray: [Object.values(REACTION_TYPE), '$_id'],
                },
              },
            },
            { $sort: { reactionOrder: 1 } },
            { $project: { _id: 0, type: '$_id', reacted: 1, count: 1 } },
          ],
        },
      },
      { ...FEED_CREATOR },
      { $unwind: '$creator' },
      { $limit: 3 },
      { ...FEED_COMMENT_REPLY_PROJECTION },
      { $sort: { createdAt: 1 } },
    ],
  },
});

export const STREAM_FEED_COMMENT_REACTIONS = (userId: string): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'stream_feed_comment_reactions',
    as: 'reactions',
    let: { feed_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$comment', '$$feed_id'] } } },
      { $group: { _id: '$type', reactions: { $push: '$user' }, count: { $sum: 1 } } },
      {
        $addFields: {
          reacted: {
            $in: [userId, '$reactions'],
          },
        },
      },
      {
        $addFields: {
          reactionOrder: {
            $indexOfArray: [Object.values(REACTION_TYPE), '$_id'],
          },
        },
      },
      { $sort: { reactionOrder: 1 } },
      { $project: { _id: 0, type: '$_id', reacted: 1, count: 1 } },
    ],
  },
});

export const STREAM_FEED_COMMENT_REACTION_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'stream_feed_comment_reactions',
    as: 'reactionCount',
    let: { feed_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$comment', '$$feed_id'] } } },
      {
        $group: {
          _id: '$comment',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          count: 1,
        },
      },
    ],
  },
};

export const STREAM_FEED_COMMENTS_POPULAR_ORDER = (
  userId: string,
  limit: number = 1,
): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'stream_feed_comments',
    as: 'comments',
    let: { feed_id: '$_id', parentComment: '$parentComment' },
    pipeline: [
      {
        $match: {
          $and: [
            {
              $expr: {
                $and: [{ $eq: ['$feed', '$$feed_id'] }, { $ne: ['$processing', true] }],
              },
            },
            { parentComment: { $exists: false } },
          ],
        },
      },
      { ...STREAM_FEED_COMMENT_REACTIONS(userId) },
      { ...STREAM_FEED_COMMENT_REPLIES(userId) },
      { ...STREAM_FEED_COMMENT_REPLIES_COUNT },
      { ...FEED_CREATOR },
      { $unwind: '$creator' },
      { $limit: limit },
      { ...FEED_COMMENT_PROJECTION },
      { $sort: { reactionCount: -1, createdAt: -1 } },
    ],
  },
});

export const STREAM_FEED_COMMENTS = (userId: string, limit: number = 3): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'stream_feed_comments',
    as: 'comments',
    let: { feed_id: '$_id', parentComment: '$parentComment' },
    pipeline: [
      {
        $match: {
          $and: [
            {
              $expr: {
                $and: [{ $eq: ['$feed', '$$feed_id'] }, { $ne: ['$processing', true] }],
              },
            },
            { parentComment: { $exists: false } },
          ],
        },
      },
      { ...STREAM_FEED_COMMENT_REACTIONS(userId) },
      { ...STREAM_FEED_COMMENT_REACTION_COUNT },
      {
        $unwind: {
          path: '$reactionCount',
          preserveNullAndEmptyArrays: true,
        },
      },
      { ...STREAM_FEED_COMMENT_REPLIES(userId) },
      { ...STREAM_FEED_COMMENT_REPLIES_COUNT },
      { ...FEED_CREATOR },
      { $unwind: '$creator' },
      { $limit: limit },
      { ...FEED_COMMENT_PROJECTION },
      { $sort: { createdAt: -1 } },
    ],
  },
});

export const STREAM_FEED_COMMENT_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'stream_feed_comments',
    as: 'commentCount',
    let: { feed_id: '$_id' },
    pipeline: [
      {
        $match: {
          $and: [
            {
              $expr: {
                $and: [{ $eq: ['$feed', '$$feed_id'] }, { $ne: ['$processing', true] }],
              },
            },
            { parentComment: { $exists: false } },
          ],
        },
      },
      { $project: { feed_id: 1 } },
    ],
  },
};

export const STREAM_FEED_REACTIONS = (userId: string): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'stream_feed_reactions',
    as: 'reactions',
    let: { feed_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$feed', '$$feed_id'] } } },
      {
        $group: {
          _id: '$type',
          reactions: { $push: '$user' },
          count: { $sum: 1 },
        },
      },
      {
        $addFields: {
          reacted: {
            $in: [userId, '$reactions'],
          },
        },
      },
      {
        $addFields: {
          reactionOrder: {
            $indexOfArray: [Object.values(REACTION_TYPE), '$_id'],
          },
        },
      },
      { $sort: { reactionOrder: 1 } },
      {
        $project: {
          _id: 0,
          type: '$_id',
          reacted: 1,
          count: 1,
        },
      },
    ],
  },
});

export const STREAM_FEED_REACTION_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'stream_feed_reactions',
    as: 'reactionCount',
    let: { feed_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$feed', '$$feed_id'] } } },
      {
        $group: {
          _id: '$feed',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          count: 1,
        },
      },
    ],
  },
};

// NFT Feeds

export const NFT_COMMUNITY: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'nft_profiles',
    as: 'community',
    localField: 'community',
    foreignField: '_id',
  },
};

export const NFT_FEED_COMMENT_REACTIONS = (userId: string): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'nft_feed_comment_reactions',
    as: 'reactions',
    let: { feed_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$comment', '$$feed_id'] } } },
      { $group: { _id: '$type', reactions: { $push: '$user' }, count: { $sum: 1 } } },
      {
        $addFields: {
          reacted: {
            $in: [userId, '$reactions'],
          },
        },
      },
      {
        $addFields: {
          reactionOrder: {
            $indexOfArray: [Object.values(REACTION_TYPE), '$_id'],
          },
        },
      },
      { $sort: { reactionOrder: 1 } },
      { $project: { _id: 0, type: '$_id', reacted: 1, count: 1 } },
    ],
  },
});

export const NFT_FEED_COMMENT_REACTION_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'nft_feed_comment_reactions',
    as: 'reactionCount',
    let: { feed_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$comment', '$$feed_id'] } } },
      {
        $group: {
          _id: '$feed_id',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          count: 1,
        },
      },
    ],
  },
};

export const NFT_FEED_COMMENT_REPLIES = (userId: string): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'nft_feed_comments',
    as: 'replies',
    let: { comment_id: '$_id' },
    pipeline: [
      {
        $match: {
          $expr: {
            $and: [{ $eq: ['$parentComment', '$$comment_id'] }, { $ne: ['$processing', true] }],
          },
        },
      },
      {
        $lookup: {
          from: 'nft_feed_comment_reactions',
          as: 'reactions',
          let: { comment_id: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$comment', '$$comment_id'] } } },
            { $group: { _id: '$type', reactions: { $push: '$user' }, count: { $sum: 1 } } },
            {
              $addFields: {
                reacted: {
                  $in: [userId, '$reactions'],
                },
              },
            },
            {
              $addFields: {
                reactionOrder: {
                  $indexOfArray: [Object.values(REACTION_TYPE), '$_id'],
                },
              },
            },
            { $sort: { reactionOrder: 1 } },
            { $project: { _id: 0, type: '$_id', reacted: 1, count: 1 } },
          ],
        },
      },
      { ...FEED_CREATOR },
      { $unwind: '$creator' },
      { $limit: 3 },
      { ...FEED_COMMENT_REPLY_PROJECTION },
      { $sort: { createdAt: 1 } },
    ],
  },
});

export const NFT_FEED_COMMENT_REPLIES_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'nft_feed_comments',
    as: 'repliesCount',
    let: { reply_id: '$_id' },
    pipeline: [
      {
        $match: {
          $expr: {
            $and: [{ $eq: ['$parentComment', '$$reply_id'] }, { $ne: ['$processing', true] }],
          },
        },
      },
      { $project: { reply_id: 1 } },
    ],
  },
};

export const NFT_FEED_COMMENT_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'nft_feed_comments',
    as: 'commentCount',
    let: { feed_id: '$_id' },
    pipeline: [
      {
        $match: {
          $and: [
            {
              $expr: {
                $and: [{ $eq: ['$feed', '$$feed_id'] }, { $ne: ['$processing', true] }],
              },
            },
            { parentComment: { $exists: false } },
          ],
        },
      },
      { $project: { feed_id: 1 } },
    ],
  },
};

export const NFT_FEED_REACTIONS = (userId: string): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'nft_feed_reactions',
    as: 'reactions',
    let: { feed_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$feed', '$$feed_id'] } } },
      {
        $group: {
          _id: '$type',
          reactions: { $push: '$user' },
          count: { $sum: 1 },
        },
      },
      {
        $addFields: {
          reacted: {
            $in: [userId, '$reactions'],
          },
        },
      },
      {
        $addFields: {
          reactionOrder: {
            $indexOfArray: [Object.values(REACTION_TYPE), '$_id'],
          },
        },
      },
      { $sort: { reactionOrder: 1 } },
      {
        $project: {
          _id: 0,
          type: '$_id',
          reacted: 1,
          count: 1,
        },
      },
    ],
  },
});

export const NFT_FEED_COMMENTS = (userId: string, limit: number = 3): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'nft_feed_comments',
    as: 'comments',
    let: { feed_id: '$_id', parentComment: '$parentComment' },
    pipeline: [
      {
        $match: {
          $and: [
            {
              $expr: {
                $and: [{ $eq: ['$feed', '$$feed_id'] }, { $ne: ['$processing', true] }],
              },
            },
            { parentComment: { $exists: false } },
          ],
        },
      },
      { ...NFT_FEED_COMMENT_REACTIONS(userId) },
      { ...NFT_FEED_COMMENT_REPLIES(userId) },
      { ...NFT_FEED_COMMENT_REPLIES_COUNT },
      { ...FEED_CREATOR },
      { $unwind: '$creator' },
      { $limit: limit },
      { ...FEED_COMMENT_PROJECTION },
      { $sort: { createdAt: -1 } },
    ],
  },
});

export const NFT_FEED_COMMENTS_POPULAR_ORDER = (userId: string, limit: number = 1): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'nft_feed_comments',
    as: 'comments',
    let: { feed_id: '$_id', parentComment: '$parentComment' },
    pipeline: [
      {
        $match: {
          $and: [
            {
              $expr: {
                $and: [{ $eq: ['$feed', '$$feed_id'] }, { $ne: ['$processing', true] }],
              },
            },
            { parentComment: { $exists: false } },
          ],
        },
      },
      { ...NFT_FEED_COMMENT_REACTIONS(userId) },
      { ...NFT_FEED_COMMENT_REACTION_COUNT },
      {
        $unwind: {
          path: '$reactionCount',
          preserveNullAndEmptyArrays: true,
        },
      },
      { ...NFT_FEED_COMMENT_REPLIES(userId) },
      { ...NFT_FEED_COMMENT_REPLIES_COUNT },
      { ...FEED_CREATOR },
      { $unwind: '$creator' },
      { $limit: limit },
      { ...FEED_COMMENT_PROJECTION },
      { $sort: { reactionCount: -1, createdAt: -1 } },
    ],
  },
});

export const NFT_FEED_REACTION_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'nft_feed_reactions',
    as: 'reactionCount',
    let: { feed_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$feed', '$$feed_id'] } } },
      {
        $group: {
          _id: '$feed',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          count: 1,
        },
      },
    ],
  },
};

// Common Feeds

export const FEED_BOLTS: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'bolt_transactions',
    as: 'bolts',
    let: { feed_id: '$_id' },
    pipeline: [
      {
        $match: {
          $expr: {
            $and: [{ $eq: ['$directTo', '$$feed_id'] }, { $eq: ['$status', TRANSACTION_STATUS.SUCCEEDED] }],
          },
        },
      },
      {
        $group: {
          _id: '$sender',
          count: { $sum: '$bolt' },
        },
      },
      { $sort: { count: 1 } },
      {
        $lookup: {
          from: 'users',
          as: 'user',
          localField: '_id',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$user',
      },
      {
        $project: {
          _id: 0,
          'sender.username': '$user.username',
          'sender.fullName': { $concat: ['$user.firstName', ' ', '$user.lastName'] },
          'sender.photoUrl': '$user.photoUrl',
          count: 1,
        },
      },
    ],
  },
};

export const FEED_BOLT_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'bolt_transactions',
    as: 'boltCount',
    let: { feed_id: '$_id' },
    pipeline: [
      {
        $match: {
          $expr: {
            $and: [{ $eq: ['$directTo', '$$feed_id'] }, { $eq: ['$status', TRANSACTION_STATUS.SUCCEEDED] }],
          },
        },
      },
      {
        $group: {
          _id: '$feed_id',
          count: { $sum: '$bolt' },
        },
      },
      {
        $project: {
          _id: 0,
          count: 1,
        },
      },
    ],
  },
};

export const REBOLT_FEED_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'stream_feeds',
    as: 'reboltCount',
    localField: '_id',
    foreignField: 'reboltFeed',
  },
};

export const REBOLT_FEED = (userId: string, populateComments?: boolean): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'stream_feeds',
    as: 'reboltFeed',
    let: { feed_id: '$reboltFeed' },
    pipeline: populateComments
      ? [
          { $match: { $expr: { $eq: ['$_id', '$$feed_id'] } } },
          { ...FEED_CREATOR },
          { $unwind: '$creator' },
          { ...STREAM_FEED_REWIND },
          { $unwind: '$rewind' },
          { ...STREAM_FEED_COMMENTS(userId) },
          { ...STREAM_FEED_COMMENT_COUNT },
          { ...STREAM_FEED_REACTIONS(userId) },
          { ...STREAM_FEED_REACTION_COUNT },
          {
            $unwind: {
              path: '$reactionCount',
              preserveNullAndEmptyArrays: true,
            },
          },
          { ...REBOLT_FEED_COUNT },
          { ...FEED_BOLTS },
          { ...FEED_BOLT_COUNT },
          {
            $unwind: {
              path: '$boltCount',
              preserveNullAndEmptyArrays: true,
            },
          },
          { ...FEED_PROJECTION },
        ]
      : [
          { $match: { $expr: { $eq: ['$_id', '$$feed_id'] } } },
          { ...FEED_CREATOR },
          { $unwind: '$creator' },
          { ...STREAM_FEED_REWIND },
          { $unwind: '$rewind' },
          { ...STREAM_FEED_COMMENT_COUNT },
          { ...STREAM_FEED_REACTIONS(userId) },
          { ...STREAM_FEED_REACTION_COUNT },
          {
            $unwind: {
              path: '$reactionCount',
              preserveNullAndEmptyArrays: true,
            },
          },
          { ...REBOLT_FEED_COUNT },
          { ...FEED_BOLTS },
          { ...FEED_BOLT_COUNT },
          {
            $unwind: {
              path: '$boltCount',
              preserveNullAndEmptyArrays: true,
            },
          },
          { ...FEED_PROJECTION },
        ],
  },
});

// User Impressions

export const USER_IMPRESSION_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'impressions',
    as: 'impressions',
    localField: '_id',
    foreignField: 'item',
  },
};

// Channel

export const ADVERTISEMENT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'advertisements',
    as: 'advertisement',
    localField: 'advertisement',
    foreignField: '_id',
  },
};

// Bolt Transaction

export const DIRECT_TO_BOLT_COUNT: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'bolt_transactions',
    as: 'boltCount',
    let: { receiver_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$receiver', '$$receiver_id'] } } },
      {
        $group: {
          _id: '$receiver',
          count: { $sum: '$bolt' },
        },
      },
      {
        $project: {
          count: 1,
        },
      },
    ],
  },
};

// User

export const PROFILE: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'user_profiles',
    as: 'profile',
    localField: '_id',
    foreignField: 'user',
  },
};

export const STREAM_PROFILE: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'stream_profiles',
    as: 'streamProfile',
    localField: '_id',
    foreignField: 'user',
  },
};

export const STREAM_SESSION: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'stream_sessions',
    as: 'streamSession',
    let: { user_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$streamer', '$$user_id'] } } },
      {
        $sort: {
          createdAt: -1,
        },
      },
    ],
  },
};

export const NFT_PROFILE: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'nft_profiles',
    as: 'nftProfile',
    localField: '_id',
    foreignField: 'user',
  },
};

export const USER_FOLLOWERS: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'user_follows',
    as: 'followers',
    let: { user_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$leader', '$$user_id'] } } },
      {
        $group: {
          _id: '$leader',
          count: { $sum: 1 },
        },
      },
    ],
  },
};

export const USER_FOLLOWING: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'user_follows',
    as: 'following',
    let: { user_id: '$_id' },
    pipeline: [
      { $match: { $expr: { $eq: ['$user', '$$user_id'] } } },
      {
        $group: {
          _id: '$user',
          count: { $sum: 1 },
        },
      },
    ],
  },
};

export const USER_FOLLOWED = (currentUserId?: string): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'user_follows',
    as: currentUserId ? 'followed' : 'none',
    let: { user_id: '$_id' },
    pipeline: [
      {
        $match: {
          $expr: {
            $and: [{ $eq: ['$leader', '$$user_id'] }, { $eq: ['$user', currentUserId] }],
          },
        },
      },
    ],
  },
});

export const USER_ONLY_FOLLOWED = (
  userId: string,
  as: string,
  dateFilter: AnyObject,
): mongoose.PipelineStage.Lookup => ({
  $lookup: {
    from: 'user_follows',
    as,
    let: { user_id: '$_id' },
    pipeline: [
      {
        $match: {
          $expr: {
            $and: [{ $eq: ['$leader', new mongoose.Types.ObjectId(userId)] }, { $eq: ['$user', '$$user_id'] }],
          },
          ...dateFilter,
        },
      },
    ],
  },
});

export const IMPRESSION_STREAM_FEED: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'stream_feeds',
    as: 'stream_feed',
    let: { feed_id: '$item' },
    pipeline: [{ $match: { $expr: { $eq: ['$_id', '$$feed_id'] } } }],
  },
};

export const STREAM_FEED_REWIND: mongoose.PipelineStage.Lookup = {
  $lookup: {
    from: 'stream_records',
    as: 'rewind',
    let: { rewind_id: '$rewind' },
    pipeline: [{ $match: { $expr: { $eq: ['$_id', '$$rewind_id'] } } }, { ...STREAM_RECORD_CATEGORY }],
  },
};
