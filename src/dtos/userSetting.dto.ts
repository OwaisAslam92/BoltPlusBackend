import { IsBoolean, IsOptional } from 'class-validator';

export class UserSettingDto {
  @IsOptional()
  @IsBoolean()
  public emailStreamingLive: boolean;

  @IsOptional()
  @IsBoolean()
  public emailFeedPost: boolean;

  @IsOptional()
  @IsBoolean()
  public emailFeedComment: boolean;

  @IsOptional()
  @IsBoolean()
  public emailFeedTags: boolean;
}
