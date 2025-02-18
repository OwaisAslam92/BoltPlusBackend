import { IsEnum, IsNumberString, IsOptional, IsString } from 'class-validator';

import { DateRangeType, DirectionType, FEED_ANALYTICS_TYPE, TRANSACTION_TYPE } from '_app/enums';

export class BaseTimeRangeDto {
  @IsOptional()
  @IsNumberString()
  public startDate: number;

  @IsOptional()
  @IsNumberString()
  public endDate: number;

  @IsOptional()
  @IsString()
  public timezone: string;
}

export class BaseListDto extends BaseTimeRangeDto {
  @IsOptional()
  @IsString()
  public orderBy: string;

  @IsOptional()
  @IsEnum(DirectionType, { message: 'Invalid direction type' })
  public direction: DirectionType;
}

export class MetricsDto extends BaseTimeRangeDto {
  @IsOptional()
  @IsEnum(DateRangeType, { message: 'Invalid dateUnit type' })
  public dateUnit: DateRangeType;

  @IsOptional()
  @IsEnum(FEED_ANALYTICS_TYPE, { message: 'Invalid type' })
  public type: FEED_ANALYTICS_TYPE;
}

export class TransactionDto extends BaseListDto {
  @IsOptional()
  @IsEnum(TRANSACTION_TYPE, { message: 'Invalid transaction type' })
  public type: TRANSACTION_TYPE;
}
