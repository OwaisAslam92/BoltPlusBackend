import { orderBy } from 'lodash';
import * as moment from 'moment';

import { FeaturedItem } from '_app/interfaces';
import { LiveStreamService } from '_app/services';

export const mapFeaturedItems = (items: Array<any>): Array<FeaturedItem> => {
  const liveViews = LiveStreamService.Instance.channelLiveViewsCount;

  const streamers: FeaturedItem[] = items
    ?.filter((item) => !!item.user)
    .map((item: any) => ({
      type: 'streamer',
      id: item?.user?.id,
      title: item.title,
      description: item.description,
      avatar: item?.user?.photoUrl,
      thumbnail: item.thumbnail,
      url: item.url,
      boltId: item.user?.username,
      liveCount: liveViews?.get(item?.user?.id?.toString()) || 0,
      startedAt: item?.streamSession?.createdAt,
    }));

  const channels: FeaturedItem[] = items
    ?.filter((item) => !!item.channelId)
    .map((item: any) => ({
      type: 'channel',
      id: item.channelId,
      title: item.fullName,
      description: item.description,
      avatar: item?.photoUrl,
      thumbnail: item.thumbnail,
      url: item.url,
      boltId: item.boltId,
      liveCount: liveViews?.get(item.channelId?.toString()) || 0,
      order: item.order,
      startedAt: moment().utc().startOf('D').toDate(),
    }));

  const orderedStreamers = orderBy(streamers, ['liveCount'], ['desc']);
  const orderedChannels = orderBy(channels, ['liveCount', 'order'], ['desc', 'asc']);

  return [...orderedStreamers, ...orderedChannels];
};
