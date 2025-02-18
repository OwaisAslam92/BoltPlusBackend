import { IsArray, IsBoolean, IsNumber, IsOptional, IsString, IsUrl } from 'class-validator';

import { ClosedCaption } from '_app/interfaces';

export class ChannelDto {
  @IsString()
  public title: string;

  @IsOptional()
  @IsString()
  public subtitle: string;

  @IsOptional()
  @IsString()
  public description: string;

  @IsOptional()
  @IsArray()
  public languages: string[];

  @IsOptional()
  @IsArray()
  public countries: string[];

  @IsUrl({}, { message: 'Invalid URL provided' })
  @IsString()
  public logo: string;

  @IsOptional()
  @IsUrl({}, { message: 'Invalid URL provided' })
  @IsString()
  thumbnail: string;

  @IsOptional()
  @IsUrl({}, { message: 'Invalid URL provided' })
  @IsString()
  coverImage: string;

  @IsOptional()
  @IsString()
  tvBackgroundColor: string;

  @IsOptional()
  @IsString()
  public twitterId: string;

  @IsOptional()
  @IsString()
  instagramId: String;

  @IsOptional()
  @IsString()
  discordId: String;

  @IsOptional()
  @IsString()
  website: String;

  @IsOptional()
  @IsBoolean()
  public isPremium: boolean;

  @IsOptional()
  @IsBoolean()
  public isLive: boolean;

  @IsBoolean()
  public enableChat: boolean;

  @IsBoolean()
  public enableTip: boolean;

  @IsString()
  public protocol: string;

  @IsString()
  public sourceType: string;

  @IsOptional()
  @IsString()
  public youtubeFormat: string;

  @IsOptional()
  @IsArray()
  public categories: string[];

  @IsOptional()
  @IsArray()
  public subCategories: string[];

  @IsOptional()
  @IsArray()
  public tags: string[];

  @IsOptional()
  @IsBoolean()
  public isOnWeb: boolean;

  @IsOptional()
  @IsBoolean()
  public isOnTV: boolean;

  @IsOptional()
  @IsBoolean()
  public isOnMobile: boolean;

  @IsOptional()
  @IsString()
  public admobAndroid?: string;

  @IsOptional()
  @IsString()
  public admobIos?: string;

  @IsOptional()
  @IsString()
  public advertisement?: string;

  @IsOptional()
  @IsArray()
  public restrictedCountries: string[];

  @IsOptional()
  @IsArray()
  public availableCountries: string[];

  @IsString()
  public url: string;

  @IsOptional()
  @IsString()
  epg?: string;

  @IsOptional()
  @IsNumber()
  epgTimezone?: number;

  @IsOptional()
  @IsArray()
  closedCaptions?: ClosedCaption[];

  @IsOptional()
  @IsString()
  public sourceUrl: string;

  @IsOptional()
  @IsString()
  public streamKey: string;

  @IsString()
  public channelId: string;

  @IsString()
  public status: string;

  @IsOptional()
  @IsArray()
  public videos: string[];

  @IsOptional()
  @IsArray()
  public vods: string[];

  @IsOptional()
  @IsUrl({}, { message: 'Invalid transmit prefix url' })
  public transmitPrefix: string;

  @IsOptional()
  @IsBoolean()
  public enableTransmitAd: boolean;

  @IsOptional()
  @IsString()
  public tvRating: string;

  @IsOptional()
  @IsArray()
  public tvContentLabels: string[];

  @IsOptional()
  @IsBoolean()
  public parental: boolean;
}

export class ChannelFollowDto {
  @IsBoolean()
  public follow: boolean;
}

export class ChannelAntmediaDto {
  @IsOptional()
  @IsNumber()
  hlsViewerCount: number;

  @IsOptional()
  @IsNumber()
  mp4Enabled: number;

  @IsOptional()
  @IsNumber()
  rtmpViewerCount: number;

  @IsString()
  type: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  streamId: string;

  @IsOptional()
  @IsString()
  streamUrl: string;

  @IsOptional()
  @IsString()
  playListStatus: string;

  @IsOptional()
  @IsBoolean()
  playlistLoopEnabled?: boolean;

  @IsOptional()
  @IsArray()
  playListItemList: { streamUrl: string; type: string }[];
}

export class ChannelAntmediaStatusDto {
  @IsString()
  status: string;
}
