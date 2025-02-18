import { IsString } from 'class-validator';

export class VideoDto {
  @IsString()
  rawFileUrl: String;
}
