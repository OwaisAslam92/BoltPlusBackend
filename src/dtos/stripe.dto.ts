import { IsBoolean, IsNotEmpty, IsNumber, IsObject, IsOptional, IsString } from 'class-validator';

export class StripeOrderDto {
  @IsNumber()
  public amount: number;

  @IsString()
  public currency: string;

  @IsNotEmpty()
  @IsString()
  public receiver: string;

  @IsNotEmpty()
  @IsString()
  public receiverType: string;

  @IsOptional()
  @IsString()
  public directToType: string;

  @IsOptional()
  @IsString()
  public directTo: string;
}

export class StripeWebhookDto {
  @IsString()
  public id: string;

  @IsString()
  public object: string;

  @IsString()
  public api_version: string;

  @IsObject()
  public data: object;

  @IsBoolean()
  public livemode: boolean;

  @IsNumber()
  public pending_webhooks: number;

  @IsObject()
  public request: object;

  @IsString()
  public type: string;

  @IsObject()
  public headers: object;

  @IsNumber()
  public created: number;
}
