import { STATUS } from '_app/enums';

import { ChannelCategory, SubCategory, Tag } from '.';

export interface Channel {
  _id: string;
  title: string;
  subtitle?: string;
  description?: string;
  languages: string[];
  countries: string[];
  logo: string;
  thumbnail: string;
  coverImage: string;
  twitterId?: string;
  instagramId?: String;
  discordId?: String;
  website?: String;
  isPremium: boolean;
  isLive: boolean;
  isOnTV: boolean;
  isOnWeb: boolean;
  isOnMobile: boolean;
  enableChat: boolean;
  enableTip: boolean;
  protocol: string;
  sourceType: string;
  youtubeFormat: string;
  categories: ChannelCategory[] | string[];
  subCategories: SubCategory[] | string[];
  tags: Tag[] | string[];
  creator: string;
  tvBackgroundColor: string;
  admobAndroid?: string;
  admobIos?: string;
  advertisement?: string;
  restrictedCountries: string[];
  availableCountries: string[];
  url: string;
  epg?: string;
  epgTimezone?: number;
  closedCaptions?: ClosedCaption[];
  sourceUrl: string;
  channelId: string;
  streamKey: string;
  status: STATUS;
  createdAt: Date;
  updatedAt: Date;
  orderInCategory: number;
  videos: string[];
  vods: string[];
  liveOrder: number;
  transmitPrefix?: string;
  enableTransmitAd?: boolean;
  backupUrl?: string;
  views: number;
  tvRating?: string;
  tvContentLabels?: string[];
  parental: boolean;
}
export interface ChannelFollow {
  _id: string;
  user: string;
  channel: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ClosedCaption = {
  languageCode: string;
  languageUrl: string;
  languageLabel: string;
};
