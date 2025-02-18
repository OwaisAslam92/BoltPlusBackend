import { ITrending } from '_app/interfaces';

export const mapDistrubutedNArray = (values: string[] = [], n: number) => {
  const selected = [];

  if (n >= values.length) {
    return values;
  }

  for (let i = 0; i < values.length; i += Math.floor(values.length / n)) {
    selected.push(values[i]);
  }

  return selected;
};

export const mapTrendingItem = (item: ITrending & { entity: any }) => ({
  id: item.id,
  type: item.type,
  streams: item.streams,
  posts: item.posts,
  views: item.views,
  comments: item.comments,
  order: item.order,
  entity: {
    id: item?.entity?.id,
    name: item.entity?.name,
    slug: item?.entity?.slug,
    thumbnails: item?.entity?.thumbnails,
    icon: item?.entity?.icon,
    title: item?.entity?.title,
    description: item?.entity?.description,
    logo: item?.entity?.logo,
    thumbnail: item?.entity?.thumbnail,
    channelId: item?.entity?.channelId,
    isLive: item?.entity?.isLive,
    followers: item?.entity?.followers,
    username: item?.entity?.username,
    photoUrl: item?.entity?.photoUrl,
    firstName: item?.entity?.firstName,
    lastName: item?.entity?.lastName,
    fullName: item?.entity?.fullName,
  },
});
