import { IsArray, IsMongoId } from 'class-validator';

export class TrendingChannelDto {
  @IsMongoId({ message: 'Invalid channel id' })
  public channelId: string;
}

export class TrendingChannelDeleteDto {
  @IsMongoId({ message: 'Invalid trending channel id' })
  public id: string;
}

export class TrendingChannelBulkDto {
  @IsArray()
  public channelIds: string[];
}
