import { IsOptional, IsString } from 'class-validator';

export class AntmediaWebhookDto {
  @IsString()
  public id: string;

  @IsString()
  public action: string;

  @IsOptional()
  @IsString()
  public streamName: string;

  @IsOptional()
  @IsString()
  public category: string;

  @IsOptional()
  @IsString()
  public vodName: string;

  @IsOptional()
  @IsString()
  public vodId: string;

  @IsOptional()
  @IsString()
  public metadata: string;
}

export class AntmediaInstanceDto {
  @IsString()
  public id: string;

  @IsString()
  @IsOptional()
  public region: string;
}
