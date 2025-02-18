import { IsNumber, IsOptional, IsString } from 'class-validator';

import { CAROUSEL_CONTENT_TYPE, CAROUSEL_SOURCE_TYPE, STATUS } from '_app/enums';

export class CarouselDto {
  @IsString()
  public title: string;

  @IsString()
  public contentType: CAROUSEL_CONTENT_TYPE;

  @IsString()
  public content: string;

  @IsString()
  public sourceType: CAROUSEL_SOURCE_TYPE;

  @IsString()
  public source: string;

  @IsNumber()
  public order: number;

  @IsOptional()
  @IsString()
  public status: STATUS;
}
