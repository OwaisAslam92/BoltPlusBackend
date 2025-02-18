import { countBy } from 'lodash';
import mongoose from 'mongoose';

import { FEED_MEDIA_TYPE, REACTION_TYPE } from '_app/enums';
import { FeedReaction } from '_app/interfaces';

export const mapFeedItem = (item: any, userId: string) => {
  if (!item) {
    return undefined;
  }
  const object = item.toJSON();
  const boltCount = object?.bolts?.reduce((a: number, b: any) => a + b?.bolt, 0);
  delete object?.bolts;
  const myReactionType = object?.reactions?.find((oItem: FeedReaction) => oItem.user?.toString() === userId)?.type;
  const reactions = countBy(object?.reactions, 'type');

  // support old media post
  const items = object?.items?.length
    ? object.items
    : object?.image
    ? [{ url: object.image, type: FEED_MEDIA_TYPE.IMAGE }]
    : object?.video
    ? [{ url: object.video, type: FEED_MEDIA_TYPE.VIDEO, videoOrigin: object.videoOrigin, thumbnail: object.thumbnail }]
    : object.rewind?.id
    ? [{ url: object.rewind?.url, type: FEED_MEDIA_TYPE.VIDEO, thumbnail: object?.rewind?.thumbnail }]
    : [];
  const text = object?.rewind?.id ? object?.rewind.title : item.text;

  return {
    ...object,
    text,
    items,
    reactions: Object.keys(reactions).map((key: REACTION_TYPE) => ({
      type: key,
      count: reactions[key],
      reacted: key === myReactionType,
    })),
    reactionCount: object?.reactions?.length,
    myReactionType,
    boltCount,
  };
};

export const mapFeeds = (items: Array<mongoose.Document>, userId: string) => {
  return items.map((item) => {
    const mappedFeed = mapFeedItem(item, userId);
    delete mappedFeed?.reboltFeed;
    return { ...mappedFeed, reboltFeed: mapFeedItem((item as any)?.reboltFeed, userId) };
  });
};

export const mapRewindToFeedDetails = (object: any): any => {
  return {
    ...object,
    reboltFeed: object?.reboltFeed?.id
      ? {
          ...object?.reboltFeed,
          ...mapRewindToFeedDetails(object?.reboltFeed),
        }
      : undefined,
    text: object.rewind?.id || object?.rewind?._id ? object?.rewind?.title : object.text || '',
    items:
      object.rewind?.id || object?.rewind?._id
        ? [{ url: object?.rewind?.url, type: FEED_MEDIA_TYPE.VIDEO, thumbnail: object?.rewind?.thumbnail }]
        : object?.items || [],
  };
};
