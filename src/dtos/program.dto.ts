import { IsEnum, IsOptional, IsString, IsUrl } from 'class-validator';

import { STATUS } from '_app/enums';

export class ProgramDto {
  @IsString()
  public epg: string;

  @IsString()
  public title: string;

  @IsOptional()
  @IsString()
  public description: string;

  @IsOptional()
  @IsString()
  public country: string;

  @IsOptional()
  @IsString()
  public city: string;

  @IsString()
  public startDate: string;

  @IsString()
  public endDate: string;

  @IsString()
  @IsEnum(STATUS)
  public status: string;
}
