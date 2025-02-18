import { IsNumber, IsString } from 'class-validator';

export class LiveViewDto {
  @IsString()
  public type: string;

  @IsString()
  public originId: string;

  @IsNumber()
  public duration: number;
}

export class FeedImpressionDto {
  @IsString()
  public type: string;

  @IsString()
  public item: string;
}
