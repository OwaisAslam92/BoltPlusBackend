import { IsOptional, IsString, IsUrl } from 'class-validator';

export class CampaignDto {
  @IsString()
  public name: string;

  @IsString()
  public description: string;

  @IsUrl({}, { message: 'Invalid URL provided' })
  @IsString()
  public targetUrl: string;

  @IsString()
  public platform: string;

  @IsOptional()
  @IsString()
  public startDate: string;

  @IsOptional()
  @IsString()
  public endDate: string;
}
