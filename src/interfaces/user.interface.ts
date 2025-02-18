import {
  BoltProvider,
  BoltWallet,
  CHANNEL_SOURCE_TYPE,
  CHANNEL_STREAM_PROTOCOL,
  MFA_TYPE,
  PRODUCTS,
  STATUS,
  USER_GENDER,
} from '_app/enums';

import { AdminRole, Category, ChannelCategory, NftProfile, SubCategory, Tag } from './';

export interface AdminUser {
  _id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: AdminRole;
  email: string;
  password: string;
  status: STATUS;
  invitedBy?: string;
}

export interface User {
  _id: string;
  id: string;
  fullName: string;
  email?: string;
  emailVerified?: boolean;
  otpEnabled?: boolean;
  secureWithdraw?: boolean;
  username: string;
  firstName: string;
  lastName: string;
  photoUrl?: string;
  localId?: string;
  providers: Array<SocialProvider>;
  passwordHash: string;
  salt: string;
  phone?: string;
  agreedTos?: boolean;
  agreedPolicy?: boolean;
  products: Array<UserProduct>;
  profile: UserProfile;
  streamProfile?: StreamProfile;
  nftProfile?: NftProfile;
  followers?: number;
  following?: number;
  followed?: boolean;
  comment?: string;
  status: STATUS;
  country?: string;
  createdAt: Date;
  updatedAt: Date;
  suspended: boolean;
  suspendedAt: Date;
  suspendedBy: string;
  subscriptionUrl?: string;
  views: number;
}

export interface SocialProvider {
  providerId: BoltProvider;
  rawId?: string;
  email?: string;
  displayName?: string;
  photoUrl?: string;
  walletAddress?: string;
  wallet?: BoltWallet;
  nonce?: string;
}

export interface UserProduct {
  user: string;
  product: PRODUCTS;
  blocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  user: string;
  username: string;
  firstName: string;
  lastName: string;
  language: string;
  interests: Array<string>;
  gender?: USER_GENDER;
  photoUrl?: string;
  coverImage?: string;
  bio?: string;
  discordId?: string;
  twitterId?: string;
  instagramId?: string;
  website?: string;
  comment?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface StreamProfile {
  _id: string;
  title: string;
  thumbnail: string;
  preview: string;
  description: string;
  tags: Tag[] | string[];
  categories?: SubCategory[] | string[];
  url: string;
  hlsUrl: string;
  isLive: boolean;
  isPremium: boolean;
  isOnTV: boolean;
  isOnWeb: boolean;
  isOnMobile: boolean;
  tvBackgroundColor: string;
  protocol: CHANNEL_STREAM_PROTOCOL;
  sourceType: CHANNEL_SOURCE_TYPE;
  enableChat: boolean;
  enableTip: boolean;
  languages: string[];
  countries: string[];
  streamKey: string;
  streamEndpoint: string;
  ivsArn: string;
  restrictedCountries: string[];
  availableCountries: string[];
  user: string;
  streamSession?: string;
  lastStreamSession?: string;
  liveCount?: number;
  status: STATUS;
  disableAutoRewindPost?: boolean;
  private?: boolean;
  privateMembers?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface UserFollow {
  _id: string;
  user: string;
  leader: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserSecret {
  user: string;
  secret?: string;
  backupCode?: Array<string>;
  type?: MFA_TYPE;
  createdAt: Date;
  updatedAt: Date;
}
