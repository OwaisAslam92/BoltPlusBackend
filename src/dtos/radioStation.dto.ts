import { IsArray, IsBoolean, IsOptional, IsString, IsUrl } from 'class-validator';

export class RadioStationDto {
  @IsString()
  public title: string;

  @IsOptional()
  @IsString()
  public description: string;

  @IsOptional()
  @IsArray()
  public languages: string[];

  @IsUrl({}, { message: 'Invalid URL provided' })
  @IsString()
  public logo: string;

  @IsString()
  public url: string;

  @IsOptional()
  @IsArray()
  public categories: string[];

  @IsOptional()
  @IsArray()
  public tags: string[];

  @IsOptional()
  @IsArray()
  public restrictedCountries: string[];

  @IsOptional()
  @IsArray()
  public availableCountries: string[];

  @IsOptional()
  @IsString()
  public creator: string;

  @IsString()
  public status: string;
}

export class RadioStationFollowDto {
  @IsBoolean()
  public follow: boolean;
}
