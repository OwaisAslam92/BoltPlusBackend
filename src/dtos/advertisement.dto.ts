import { IsOptional, IsString, IsUrl } from 'class-validator';

import { STATUS } from '_app/enums';

export class AdvertisementDto {
  @IsString()
  public title: string;

  @IsUrl({}, { message: 'Invalid URL provided' })
  public link: string;

  @IsOptional()
  @IsString()
  public description: string;

  @IsString()
  public assetType: string;

  @IsOptional()
  @IsUrl({}, { message: 'Invalid URL provided' })
  public assetUrl: string;

  @IsOptional()
  @IsString()
  public status: STATUS;
}
