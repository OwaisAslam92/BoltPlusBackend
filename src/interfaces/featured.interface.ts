export interface FeaturedItem {
  id: string;
  title: string;
  description: string;
  avatar: string;
  thumbnail: string;
  url: string;
  boltId: string;
  liveCount: number;
  type: 'streamer' | 'channel';
  order?: number;
  startedAt: Date;
}
