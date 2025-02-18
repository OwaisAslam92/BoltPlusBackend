import { IsEnum, IsMongoId, IsOptional, IsString } from 'class-validator';

import { ANALYTICS_TRACK_TYPE } from '_app/enums';

export class AnalyticsTrackViewsDto {
  @IsEnum(ANALYTICS_TRACK_TYPE, { message: 'Invalid track type' })
  type: string;

  @IsMongoId({ message: 'Invalid entity' })
  entityId: string;

  @IsOptional()
  @IsMongoId({ message: 'Invalid user' })
  userId: string;
}
