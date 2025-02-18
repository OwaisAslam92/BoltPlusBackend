import { IsBoolean, IsEnum, IsOptional } from 'class-validator';

import { REDIS_KEYS } from '_app/config';

export class CleanCacheDto {
  @IsOptional()
  @IsEnum(REDIS_KEYS, { message: 'Invalid cache key' })
  key: string;

  @IsOptional()
  @IsBoolean()
  all: boolean;
}
