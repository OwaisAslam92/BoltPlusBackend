import { IsArray, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class AwsS3Dto {
  @IsNotEmpty()
  public eventVersion: string;

  @IsString()
  public eventSource: string;

  @IsString()
  public awsRegion: string;

  @IsString()
  public eventTime: string;

  @IsString()
  public eventName: string;

  @IsObject()
  public userIdentity: object;
}

export class AwsIvsDto {
  @IsString()
  public version: string;

  @IsString()
  public id: string;

  @IsString()
  public 'detail-type': string;

  @IsString()
  public source: string;

  @IsString()
  public account: string;

  @IsString()
  public time: string;

  @IsString()
  public region: string;

  @IsArray()
  public resources: string[];

  @IsObject()
  public detail: object;
}
