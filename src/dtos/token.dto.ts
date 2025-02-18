import { IsNumber, IsNumberString, IsOptional, IsString, IsUrl, Length } from 'class-validator';

export class TokenDto {
  @IsString()
  public name: string;

  @IsString()
  public symbol: string;

  @IsString()
  public contractAddress: string;

  @IsNumber()
  public tokenDecimal: number;

  @IsString()
  public coingeckoId: string;

  @IsString()
  public moonpayId: string;

  @IsString()
  public blockchain: string;
}

export class MFATokenDto {
  @IsNumberString({ message: 'Invalid code.' })
  @Length(6, 6, { message: 'Invalid code.' })
  public token: string;
}

export class ApiTokenDto {
  @IsString()
  public title: string;

  @IsOptional()
  @IsString()
  public description: string;

  @IsOptional()
  @IsNumber()
  public expireAt: number;
}
