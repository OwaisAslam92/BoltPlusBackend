import mongoose, { AnyObject } from 'mongoose';

import { FeedSearchDto, NFTFeedCreateDto, ReboltDto, StreamFeedCreateDto } from '_app/dtos';
import { FEED_MEDIA_TYPE, REACTION_TYPE } from '_app/enums';
import { HttpException, NotFoundException } from '_app/exceptions';
import { StreamFeed, User } from '_app/interfaces';
import { BoltPartialJobs } from '_app/jobs';
import {
  nftFeedCommentModel,
  nftFeedCommentReactionModel,
  nftFeedLikeModel,
  nftFeedModel,
  nftFeedReactionModel,
  nftProfileModel,
  streamFeedCommentModel,
  streamFeedCommentReactionModel,
  streamFeedModel,
  streamFeedReactionModel,
  userModel,
} from '_app/models';
import {
  DraftUtils,
  NFTFeedCommentRepliesQuery,
  NFTFeedCommentsQuery,
  NFTFeedDetailQuery,
  NFTFeedsQuery,
  POPULATE,
  SocketNotifier,
  StreamFeedByUserQuery,
  StreamFeedByUserQueryWithFilter,
  StreamFeedCommentReactionUsersQuery,
  StreamFeedCommentRepliesQuery,
  StreamFeedCommentsQuery,
  StreamFeedDetailQuery,
  StreamFeedReactionUsersQuery,
  StreamFeedsQuery,
} from '_app/utils';

import { TagService } from './tag.service';

export class FeedService {
  public streamFeed = streamFeedModel;
  public streamFeedReaction = streamFeedReactionModel;
  public streamFeedComment = streamFeedCommentModel;
  public streamFeedCommentReaction = streamFeedCommentReactionModel;
  public nftFeed = nftFeedModel;
  public nftFeedComment = nftFeedCommentModel;
  public nftFeedLike = nftFeedLikeModel;
  public nftFeedReaction = nftFeedReactionModel;
  public nftFeedCommentReaction = nftFeedCommentReactionModel;
  public nftProfile = nftProfileModel;
  public user = userModel;

  private tagService = TagService.getInstance();

  static _sharedInstance: FeedService = null;

  static getInstance() {
    if (!FeedService._sharedInstance) {
      FeedService._sharedInstance = new FeedService();
    }
    return FeedService._sharedInstance;
  }

  public async getStreamFeeds(
    user: User,
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy?: string,
  ) {
    const filter = query
      ? {
          $or: [{ text: new RegExp(query, 'i') }],
        }
      : {};
    const feedQuery = this.streamFeed
      .find({ ...filter, processing: { $ne: true } })
      .populate({
        path: 'creator',
        select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1, profile: -1 },
      })
      .populate({
        path: 'channel',
        strictPopulate: false,
      })
      .populate('likes')
      .populate({
        path: 'isLiked',
        match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }),
      })
      .populate({
        path: 'comments',
        populate: [
          {
            path: 'creator',
            select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1, profile: -1 },
          },
          { path: 'likes' },
          { path: 'isLiked', match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }) },
          {
            path: 'replies',
            populate: [
              {
                path: 'creator',
                select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1, profile: -1 },
              },
              { path: 'likes' },
              { path: 'isLiked', match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }) },
            ],
            options: { sort: { createdAt: 1 }, limit: 3 },
          },
          { path: 'repliesCount', strictPopulate: false },
        ],
        options: { sort: { createdAt: -1 }, limit: 3 },
        match: () => ({ parentComment: { $exists: false } }),
      })
      .populate('commentCount')
      .skip(skip)
      .limit(limit);
    if (orderBy) {
      feedQuery.sort({ text: 1 });
    } else {
      feedQuery.sort({ createdAt: -1 });
    }
    const total = await this.streamFeed.find().merge(feedQuery).skip(0).limit(null).countDocuments();
    const feeds = await feedQuery;
    return {
      data: feeds || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getStreamFeedById(user: User, feedId: string) {
    const feed = await this.streamFeed
      .findById(feedId)
      .populate({
        path: 'creator',
        select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1 },
        strictPopulate: false,
      })
      .populate({
        path: 'channel',
        strictPopulate: false,
      })
      .populate('likes')
      .populate({
        path: 'isLiked',
        match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }),
      })
      .populate({
        path: 'comments',
        populate: [
          {
            path: 'creator',
            select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1, profile: -1 },
          },
          { path: 'likes' },
          { path: 'isLiked', match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }) },
          {
            path: 'replies',
            populate: [
              {
                path: 'creator',
                select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, profile: -1 },
              },
              { path: 'likes' },
              { path: 'isLiked', match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }) },
            ],
            options: { sort: { createdAt: 1 }, limit: 3 },
          },
          { path: 'repliesCount', strictPopulate: false },
        ],
        options: { sort: { createdAt: -1 }, limit: 3 },
        match: () => ({ parentComment: { $exists: false } }),
      })
      .populate('commentCount');

    return feed;
  }

  public async getStreamFeedsByChannel(
    user: User,
    channelId: string,
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy?: string,
  ) {
    const filter = query
      ? {
          $or: [{ text: new RegExp(query, 'i') }],
        }
      : {};
    const feedQuery = this.streamFeed
      .find({ channel: new mongoose.Types.ObjectId(channelId), ...filter, processing: { $ne: true } })
      .populate({
        path: 'creator',
        select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1 },
        strictPopulate: false,
      })
      .populate({
        path: 'channel',
        strictPopulate: false,
      })
      .populate('likes')
      .populate({
        path: 'isLiked',
        match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }),
      })
      .skip(skip)
      .limit(limit);
    if (orderBy) {
      feedQuery.sort({ text: 1 });
    } else {
      feedQuery.sort({ createdAt: -1 });
    }
    const total = await this.streamFeed.find().merge(feedQuery).skip(0).limit(null).countDocuments();
    const feeds = await feedQuery;
    return {
      data: feeds || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getStreamFeedsByUser(
    user: User,
    userId: string,
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy?: string,
  ) {
    const filter = query
      ? {
          $or: [{ text: new RegExp(query, 'i') }],
        }
      : {};
    const feedQuery = this.streamFeed
      .find({ creator: new mongoose.Types.ObjectId(userId), ...filter, processing: { $ne: true } })
      .populate({
        path: 'creator',
        select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1 },
        strictPopulate: false,
      })
      .populate({
        path: 'channel',
        strictPopulate: false,
      })
      .populate('likes')
      .populate({
        path: 'isLiked',
        match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }),
      })
      .populate({
        path: 'comments',
        populate: [
          {
            path: 'creator',
            select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1, profile: -1 },
          },
          { path: 'likes' },
          { path: 'isLiked', match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }) },
          {
            path: 'replies',
            populate: [
              {
                path: 'creator',
                select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1, profile: -1 },
              },
              { path: 'likes' },
              { path: 'isLiked', match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }) },
            ],
            options: { sort: { createdAt: 1 }, limit: 3 },
          },
          { path: 'repliesCount', strictPopulate: false },
        ],
        options: { sort: { createdAt: -1 }, limit: 3 },
        match: () => ({ parentComment: { $exists: false } }),
      })
      .populate('commentCount')
      .skip(skip)
      .limit(limit);
    if (orderBy) {
      feedQuery.sort({ text: 1 });
    } else {
      feedQuery.sort({ createdAt: -1 });
    }
    const total = await this.streamFeed.find().merge(feedQuery).skip(0).limit(null).countDocuments();
    const feeds = await feedQuery;
    return {
      data: feeds || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async createStreamFeed(feedData: StreamFeedCreateDto, creator: string, channel?: string) {
    const data = await this.streamFeed.create({
      creator,
      channel,
      processing: !!feedData.video,
      text: feedData.text,
      image: feedData.image,
      video: feedData.video,
    });
    const feed = await this.streamFeed
      .findById(data._id)
      .populate({
        path: 'creator',
        select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1 },
        strictPopulate: false,
      })
      .populate({
        path: 'channel',
        strictPopulate: false,
      });
    return feed;
  }

  public async createStreamFeed2(feedData: StreamFeedCreateDto, creator: string, channel?: string) {
    const tags = DraftUtils.getDraftObjects(feedData?.draftContent)?.tags || [];
    const data = await this.streamFeed.create({
      creator,
      channel,
      rewind: feedData.rewind,
      processing: !!feedData?.items?.some((item) => item.type === FEED_MEDIA_TYPE.VIDEO),
      text: feedData?.text,
      giphy: feedData?.giphy,
      draftContent: feedData?.draftContent,
      items: feedData?.items,
      tags,
    });
    const feed = await this.streamFeed
      .findById(data._id)
      .populate({
        path: 'creator',
        select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1 },
        strictPopulate: false,
      })
      .populate({
        path: 'channel',
        strictPopulate: false,
      })
      .populate({
        path: 'rewind',
        select: { thumbnails: 0 },
        populate: { path: 'categories', select: 'id name' },
        strictPopulate: false,
      });

    this.tagService.syncTags(tags);

    SocketNotifier.notifyNewFeedPost({ creator, feedId: feed.id });
    return feed;
  }

  public async createStreamFeedComment(feedId: string, feedData: StreamFeedCreateDto, creator: string) {
    if (!(await this.streamFeed.findById(feedId))) {
      throw new NotFoundException('Feed');
    }
    const data = await this.streamFeedComment.create({
      feed: feedId,
      creator,
      processing: !!feedData.video,
      ...feedData,
    });
    const feed = await this.streamFeedComment.findById(data._id).populate({
      path: 'creator',
      select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1 },
      strictPopulate: false,
    });
    return feed;
  }

  public async createStreamFeedCommentReply(
    feedId: string,
    commentId: string,
    feedData: StreamFeedCreateDto,
    creator: string,
  ) {
    const data = await this.streamFeedComment.create({
      feed: feedId,
      parentComment: commentId,
      creator,
      processing: !!feedData.video,
      ...feedData,
    });
    const feed = await this.streamFeedComment.findById(data._id).populate({
      path: 'creator',
      select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1 },
      strictPopulate: false,
    });
    return feed;
  }

  public async likeStreamFeed(like: boolean, feedId: string, userId: string) {
    if (like) {
      await this.addStreamFeedReaction(REACTION_TYPE.LIKE, feedId, userId);
    } else {
      await this.removeStreamFeedReaction(REACTION_TYPE.LIKE, feedId, userId);
    }

    return true;
  }

  public async addStreamFeedReaction(type: REACTION_TYPE, feedId: string, userId: string) {
    const reaction = await this.streamFeedReaction.findOneAndUpdate(
      { feed: feedId, user: userId, type },
      { type },
      { upsert: true, new: true },
    );
    return reaction;
  }

  public async removeStreamFeedReaction(type: REACTION_TYPE, feedId: string, userId: string) {
    await this.streamFeedReaction.deleteOne({ feed: feedId, user: userId, type });
    return true;
  }

  public async addStreamFeedCommentReaction(type: REACTION_TYPE, commentId: string, userId: string) {
    const commentReaction = await this.streamFeedCommentReaction.findOneAndUpdate(
      { comment: commentId, user: userId, type },
      { type },
      { upsert: true, new: true },
    );
    return commentReaction;
  }

  public async removeStreamFeedCommentReaction(type: REACTION_TYPE, commentId: string, userId: string) {
    await this.streamFeedCommentReaction.deleteOne({ comment: commentId, user: userId, type });
    return true;
  }

  public async likeStreamFeedComment(like: boolean, commentId: string, userId: string) {
    if (like) {
      await this.addStreamFeedCommentReaction(REACTION_TYPE.LIKE, commentId, userId);
    } else {
      await this.removeStreamFeedCommentReaction(REACTION_TYPE.LIKE, commentId, userId);
    }
    return true;
  }

  public async likeNFTFeed(like: boolean, feedId: string, userId: string) {
    if (like) {
      await this.addNftFeedReaction(REACTION_TYPE.LIKE, feedId, userId);
    } else {
      await this.removeNftFeedReaction(REACTION_TYPE.LIKE, feedId, userId);
    }
    return true;
  }

  public async addNftFeedReaction(type: REACTION_TYPE, feedId: string, userId: string) {
    if (!(await this.nftFeed.findById(feedId))) {
      throw new NotFoundException('Nft Feed');
    }
    await this.nftFeedReaction.findOneAndUpdate({ feed: feedId, user: userId, type }, { type }, { upsert: true });
    return true;
  }

  public async removeNftFeedReaction(type: REACTION_TYPE, feedId: string, userId: string) {
    await this.nftFeedReaction.deleteOne({ feed: feedId, user: userId, type });
    return true;
  }

  public async addNftFeedCommentReaction(type: REACTION_TYPE, commentId: string, userId: string) {
    await this.nftFeedCommentReaction.findOneAndUpdate(
      { comment: commentId, user: userId, type },
      { type },
      { upsert: true },
    );
    return true;
  }

  public async removeNftFeedCommentReaction(type: REACTION_TYPE, commentId: string, userId: string) {
    await this.nftFeedCommentReaction.deleteOne({ comment: commentId, user: userId, type });
    return true;
  }

  public async getNFTFeed(feedId: string) {
    const channel = await this.nftFeed.findById(feedId);
    return channel;
  }

  public async createNFTFeed(feedData: NFTFeedCreateDto, creator: string, community: string) {
    const nftCommunity = await this.nftProfile.findById(community);
    if (!nftCommunity) {
      throw new NotFoundException('NFT Community');
    }
    const data = await this.nftFeed.create({
      creator,
      community,
      processing: !!feedData.video,
      ...feedData,
    });

    const feed = await this.nftFeed
      .findById(data._id)
      .populate({
        path: 'creator',
        select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1 },
        strictPopulate: false,
      })
      .populate({
        path: 'community',
        strictPopulate: false,
      });

    return feed;
  }

  public async createNftFeedComment(feedId: string, feedData: StreamFeedCreateDto, creator: string) {
    if (!(await this.nftFeed.findById(feedId))) {
      throw new NotFoundException('Feed');
    }
    const data = await this.nftFeedComment.create({
      feed: feedId,
      creator,
      processing: !!feedData.video,
      ...feedData,
    });
    const feed = await this.nftFeedComment.findById(data._id).populate({
      path: 'creator',
      select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1 },
      strictPopulate: false,
    });
    return feed;
  }

  public async updateNFTFeed(feedId: string, feedData: NFTFeedCreateDto) {
    const data = await this.nftFeed.findByIdAndUpdate(feedId, feedData, { new: true });
    return data;
  }

  public async getNFTFeeds(
    user: User,
    communityId: string | undefined,
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy?: string,
  ) {
    const filter = query
      ? {
          $or: [{ text: new RegExp(query, 'i') }],
        }
      : {};
    const feedQuery = this.nftFeed
      .find(
        communityId
          ? { community: communityId, ...filter, processing: { $ne: true } }
          : { ...filter, processing: { $ne: true } },
      )
      .populate({
        path: 'creator',
        select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1 },
        strictPopulate: false,
      })
      .populate({
        path: 'community',
        select: { _id: 1, contractAddress: 1, slug: 1 },
        strictPopulate: false,
      })
      .populate('likes')
      .populate({
        path: 'isLiked',
        match: () => ({ user: user._id, isLike: true }),
      })
      .skip(skip)
      .limit(limit);
    if (orderBy) {
      feedQuery.sort({ text: 1 });
    } else {
      feedQuery.sort({ createdAt: -1 });
    }
    const total = await this.nftFeed.find().merge(feedQuery).skip(0).limit(null).countDocuments();
    const feeds = await feedQuery;
    return {
      data: feeds || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async deleteNFTFeed(_id: string, userId: string) {
    const feed = await this.nftFeed.findOneAndDelete({ _id, creator: userId });
    if (!feed) {
      throw new HttpException(404, 'You are not allowed to delete this post.');
    }
    BoltPartialJobs.removeNftFeedReferencesJob({ feedId: _id });
    return true;
  }

  public async deleteNftFeedComment(_id: string, userId: string) {
    const comment = await this.nftFeedComment.findOneAndDelete({ _id, creator: userId });
    if (!comment) {
      throw new HttpException(404, 'You are not allowed to delete this comment.');
    }
    BoltPartialJobs.removeNftFeedReferencesJob({ commentId: _id });
    return true;
  }

  public async deleteStreamFeed(_id: string, userId: string) {
    const feed = await this.streamFeed.findOneAndDelete({ _id, creator: userId });
    if (!feed) {
      throw new HttpException(404, 'You are not allowed to delete this post.');
    }
    BoltPartialJobs.removeStreamFeedReferencesJob({ feedId: _id });
    return true;
  }

  public async deleteStreamFeedByAdmin(_id: string) {
    await this.streamFeed.findOneAndDelete({ _id });
    BoltPartialJobs.removeStreamFeedReferencesJob({ feedId: _id });
    return true;
  }

  public async deleteStreamFeedByRewind(rewindId: string) {
    const feed = await this.streamFeed.findOneAndDelete({ rewind: rewindId });
    if (feed?.id) {
      BoltPartialJobs.removeStreamFeedReferencesJob({ feedId: feed.id?.toString() });
    }
  }

  public async deleteStreamFeedComment(_id: string, userId: string) {
    const comment = await this.streamFeedComment.findOneAndDelete({ _id, creator: userId });
    if (!comment) {
      throw new HttpException(404, 'You are not allowed to delete this comment.');
    }
    BoltPartialJobs.removeStreamFeedReferencesJob({ commentId: _id });
    return true;
  }

  public async getStreamFeedComments(user: User, feedId: string, limit: number = 3, lastId?: string) {
    const query = this.streamFeedComment.find(
      lastId
        ? { _id: { $lt: lastId }, feed: feedId, parentComment: { $exists: false } }
        : { feed: feedId, parentComment: { $exists: false } },
    );
    const comments = await query
      .populate([
        {
          path: 'creator',
          select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1, profile: -1 },
        },
        { path: 'likes' },
        { path: 'isLiked', match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }) },
        {
          path: 'replies',
          populate: [
            {
              path: 'creator',
              select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1, profile: -1 },
            },
            { path: 'likes' },
            { path: 'isLiked', match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }) },
          ],
          options: { sort: { createdAt: 1 }, limit: 3 },
        },
        { path: 'repliesCount', strictPopulate: false },
      ])
      .sort({ createdAt: -1 })
      .limit(limit);

    return comments || [];
  }

  public async getStreamFeedCommentReplies(
    user: User,
    feedId: string,
    limit: number = 3,
    commentId: string,
    lastId?: string,
  ) {
    const query = this.streamFeedComment
      .find(
        lastId
          ? { _id: { $gt: lastId }, feed: feedId, parentComment: commentId }
          : { feed: feedId, parentComment: commentId },
      )
      .sort({ createdAt: 1 })
      .limit(limit);
    const comments = await query.populate([
      {
        path: 'creator',
        select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1, profile: -1 },
      },
      { path: 'likes' },
      { path: 'isLiked', match: () => ({ user: user._id, type: REACTION_TYPE.LIKE }) },
    ]);
    return comments || [];
  }

  // v2 endpoints

  public async getStreamFeedsV2(user: User, limit: number, page: number) {
    const feedQuery = this.streamFeed
      .find({ processing: { $ne: true } })
      .populate({
        path: 'creator',
        select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1, profile: -1 },
      })
      .populate({
        path: 'reboltFeed',
        populate: [
          { path: 'creator', select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1, profile: -1 } },
          {
            path: 'rewind',
            select: { thumbnails: 0 },
            populate: { path: 'categories', select: 'id name' },
            strictPopulate: false,
          },
          'bolts',
          'reboltCount',
          'commentCount',
          'reactions',
        ],
      })
      .populate({
        path: 'rewind',
        select: { thumbnails: 0 },
        populate: { path: 'categories', select: 'id name' },
        strictPopulate: false,
      })
      .populate('bolts')
      .populate('reboltCount')
      .populate('commentCount')
      .populate('reactions')

      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await this.streamFeed.find().merge(feedQuery).skip(0).limit(null).countDocuments();
    const feeds = POPULATE.mapFeeds(await feedQuery, user._id.toString());
    return {
      data: feeds || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getStreamFeedByIdV2(user: User, feedId: string) {
    const data = (await this.streamFeed.aggregate(StreamFeedDetailQuery(feedId, user._id), {
      allowDiskUse: true,
    })) as StreamFeed[];

    if (!data[0]) {
      throw new NotFoundException('Feed');
    }
    return POPULATE.mapRewindToFeedDetails(data[0]);
  }

  public async getNftFeedByIdV2(user: User, feedId: string) {
    const data = await this.nftFeed.aggregate(NFTFeedDetailQuery(feedId, user._id), { allowDiskUse: true });
    return data[0];
  }

  public async getStreamFeedsByUserV2(
    user: User,
    ownerId: string,
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy?: string,
  ) {
    const feeds = await this.streamFeed.aggregate(StreamFeedByUserQuery(page, limit, user._id, ownerId), {
      allowDiskUse: true,
    });
    const items = feeds[0]?.data?.map(POPULATE.mapRewindToFeedDetails);
    return {
      data: items,
      page: Number(page),
      limit: Number(limit),
      total: feeds[0]?.pagination[0]?.count || 0,
    };
  }

  public async getStreamFeedCommentsV2(user: User, feedId: string, limit: number = 3, lastId?: string) {
    const comments = await this.streamFeedComment.aggregate(StreamFeedCommentsQuery(user._id, feedId, limit, lastId));
    return comments || [];
  }

  public async getStreamFeedCommentRepliesV2(
    user: User,
    feedId: string,
    limit: number = 3,
    commentId: string,
    lastId?: string,
  ) {
    const replies = await this.streamFeedComment.aggregate(
      StreamFeedCommentRepliesQuery(user._id, feedId, commentId, limit, lastId),
    );
    return replies || [];
  }

  public async getStreamFeedReactionUsers(feedId: string, type: REACTION_TYPE) {
    const res = await this.streamFeedReaction.aggregate(StreamFeedReactionUsersQuery(feedId, type));
    return res;
  }

  public async getStreamFeedCommentReactionUsers(commentId: string, type: REACTION_TYPE) {
    const res = await this.streamFeedCommentReaction.aggregate(StreamFeedCommentReactionUsersQuery(commentId, type));
    return res;
  }

  public async getNFTFeedsV2(user: User, limit: number, page: number) {
    const data = await this.nftFeed.aggregate(NFTFeedsQuery(page, limit, undefined, user._id), {
      allowDiskUse: true,
    });
    return {
      data: data[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count || 0,
    };
  }

  public async getNFTFeedsByCommunityV2(user: User, communityId: string | undefined, limit: number, page: number) {
    const data = await this.nftFeed.aggregate(NFTFeedsQuery(page, limit, communityId, user._id), {
      allowDiskUse: true,
    });
    return {
      data: data[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count || 0,
    };
  }

  public async getNftFeedReactionUsers(feedId: string, type: REACTION_TYPE) {
    const res = await this.nftFeedReaction.aggregate(StreamFeedReactionUsersQuery(feedId, type));
    return res;
  }

  public async getNftFeedCommentReactionUsers(commentId: string, type: REACTION_TYPE) {
    const res = await this.nftFeedCommentReaction.aggregate(StreamFeedCommentReactionUsersQuery(commentId, type));
    return res;
  }

  public async getNftFeedCommentsV2(user: User, feedId: string, limit: number = 3, lastId?: string) {
    const comments = await this.nftFeedComment.aggregate(NFTFeedCommentsQuery(user._id, feedId, limit, lastId));
    return comments || [];
  }

  public async getNftFeedCommentRepliesV2(
    user: User,
    feedId: string,
    limit: number = 3,
    commentId: string,
    lastId?: string,
  ) {
    const replies = await this.nftFeedComment.aggregate(
      NFTFeedCommentRepliesQuery(user._id, feedId, commentId, limit, lastId),
    );
    return replies || [];
  }

  public async createNftFeedCommentReply(
    feedId: string,
    commentId: string,
    feedData: StreamFeedCreateDto,
    creator: string,
  ) {
    if (!(await this.nftFeedComment.findById(commentId))) {
      throw new NotFoundException('Comment');
    }
    const data = await this.nftFeedComment.create({
      feed: feedId,
      parentComment: commentId,
      creator,
      processing: !!feedData.video,
      ...feedData,
    });
    const feed = await this.nftFeedComment.findById(data._id).populate({
      path: 'creator',
      select: { firstName: 1, lastName: 1, photoUrl: 1, username: 1, country: 1 },
      strictPopulate: false,
    });
    return feed;
  }

  public async reboltStreamFeed(feedId: string, creator: User, data: ReboltDto) {
    const feed = await this.streamFeed.findById(feedId);
    if (!feed) {
      throw new NotFoundException('Feed');
    }

    if (await this.streamFeed.findOne({ creator: creator.id, reboltFeed: feedId })) {
      throw new HttpException(400, "You've already rebolted this feed.");
    }

    await this.streamFeed.create({
      creator: creator.id,
      reboltFeed: feed.reboltFeed || feedId,
      processing: false,
      text: data.text,
    });
    return;
  }

  public async removeReboltStreamFeed(feedId: string, creator: User) {
    await this.streamFeed.findOneAndDelete({ creator: creator.id, reboltFeed: feedId });
    return;
  }

  public async getUserStreamFeedsByImpressions(
    page: number,
    limit: number,
    creatorId: string,
    userId: string,
    dateFilter: AnyObject,
  ) {
    const feeds = await this.streamFeed.aggregate(
      StreamFeedByUserQueryWithFilter(page, limit, creatorId, userId, dateFilter, { impressions: -1 }),
      { allowDiskUse: true },
    );

    return {
      data: feeds[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: feeds[0]?.pagination[0]?.count || 0,
    };
  }

  public async getUserStreamFeedsByReaction(
    page: number,
    limit: number,
    creatorId: string,
    userId: string,
    dateFilter: AnyObject,
  ) {
    const feeds = await this.streamFeed.aggregate(
      StreamFeedByUserQueryWithFilter(page, limit, creatorId, userId, dateFilter, { reactionCount: -1 }),
      { allowDiskUse: true },
    );

    return {
      data: feeds[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: feeds[0]?.pagination[0]?.count || 0,
    };
  }

  public async getUserStreamFeedsByComment(
    page: number,
    limit: number,
    creatorId: string,
    userId: string,
    dateFilter: AnyObject,
  ) {
    const feeds = await this.streamFeed.aggregate(
      StreamFeedByUserQueryWithFilter(page, limit, creatorId, userId, dateFilter, { commentCount: -1 }),
      { allowDiskUse: true },
    );

    return {
      data: feeds[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: feeds[0]?.pagination[0]?.count || 0,
    };
  }

  public async getUserTopFeeds(creatorId: string, userId: string, filter: AnyObject) {
    const [
      {
        data: [impressionFeed],
      },
      {
        data: [reactionFeed],
      },
      {
        data: [commentFeed],
      },
    ] = await Promise.all([
      this.getUserStreamFeedsByImpressions(1, 1, creatorId, userId, filter),
      this.getUserStreamFeedsByReaction(1, 1, creatorId, userId, filter),
      this.getUserStreamFeedsByComment(1, 1, creatorId, userId, filter),
    ]);

    return {
      impressionFeed,
      reactionFeed,
      commentFeed,
    };
  }

  public async searchFeeds(feedSearchData: FeedSearchDto) {
    const { queryType } = feedSearchData;
    let { query } = feedSearchData;
    if (queryType == 'creator') {
      const user = await this.user.findOne({ username: query });
      query = user.id;
    }
    const filter: any = {};
    filter[queryType] = queryType === '_id' ? new mongoose.Types.ObjectId(query) : query;
    const feeds = await this.streamFeed.find(filter);
    return feeds;
  }
}
