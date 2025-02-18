import { IsArray, IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';

import { StreamMuteTime } from '_app/enums';

export class AssignModertorDto {
  @IsString()
  public streamer: string;

  @IsString()
  public user: string;

  @IsBoolean()
  public status: boolean;
}

export class BanUserDto {
  @IsString()
  public streamer: string;

  @IsString()
  public user: string;

  @IsBoolean()
  public status: boolean;
}

export class UnMuteUserDto {
  @IsString()
  public streamer: string;

  @IsString()
  public user: string;
}

export class MuteUserDto extends UnMuteUserDto {
  @IsEnum(StreamMuteTime, { message: 'Invalid mute time type' })
  public time: StreamMuteTime;
}

export class UpdateStreamRecordDto {
  @IsOptional()
  @IsString()
  public title: string;

  @IsOptional()
  @IsString()
  public description: string;

  @IsOptional()
  @IsString()
  public thumbnail: string;

  @IsOptional()
  @IsBoolean()
  public private: boolean;

  @IsOptional()
  @IsString()
  public language: string;

  @IsOptional()
  @IsArray()
  public categories: string[];
}
