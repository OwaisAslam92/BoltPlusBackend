import { FEED_MEDIA_TYPE, REACTION_TYPE, STATUS } from '_app/enums';

import { GiphyObject } from './giphy.interface';

export interface BaseFeed {
  _id: string;
  paranetComment?: string;
  creator: string;
  text?: string;
  giphy?: GiphyObject;
  draftContent?: string;
  image?: string;
  video?: string;
  videoOrigin?: string;
  thumbnail?: string;
  processing?: boolean;
  isLiked?: boolean;
  status?: STATUS;
  tags?: string[];
  views: number;
  createdAt?: Date;
  updatedAt?: Date;
  deleted?: boolean;
}

export interface FeedLike {
  id: string;
  user: string;
  feed: string;
  isLike?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface FeedReaction {
  id: string;
  user: string;
  feed: string;
  type: REACTION_TYPE;
  createdAt?: Date;
  updatedAt?: Date;
}
export interface FeedCommentReaction {
  id: string;
  user: string;
  comment: string;
  type: REACTION_TYPE;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface NFTFeed extends BaseFeed {
  community: string;
  public?: boolean;
}

export interface MediaItem {
  _id?: string;
  type: FEED_MEDIA_TYPE;
  url: string;
  thumbnail?: string;
  videoOrigin?: string;
  caption?: string;
  order?: number;
}

export interface StreamFeed extends BaseFeed {
  channel: string;
  reboltFeed?: string;
  rewind?: string;
  items?: [MediaItem];
}
