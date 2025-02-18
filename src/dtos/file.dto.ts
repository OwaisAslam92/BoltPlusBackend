import { IsString } from 'class-validator';

export class FileDto {
  @IsString()
  public bucket: string;

  @IsString()
  public folder: string;

  @IsString()
  public type: string;

  @IsString()
  public name: string;
}

export class FeedFileDto {
  @IsString()
  public folder: string;

  @IsString()
  public type: string;

  @IsString()
  public name: string;
}

export class ProfileFileDto {
  @IsString()
  public folder: string;

  @IsString()
  public type: string;

  @IsString()
  public name: string;
}

export class AssetFileDto {
  @IsString()
  public folder: string;

  @IsString()
  public type: string;

  @IsString()
  public name: string;
}

export class AntmediaFileDto {
  @IsString()
  public folder: string;

  @IsString()
  public type: string;

  @IsString()
  public name: string;
}
