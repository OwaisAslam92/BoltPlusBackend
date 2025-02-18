import { IsNumber, IsString } from 'class-validator';

export class WhitelistTokenDto {
  @IsString()
  public name: string;

  @IsString()
  public symbol: string;

  @IsString()
  public contractAddress: string;

  @IsString()
  public coingeckoId: string;

  @IsString()
  public blockchain: string;

  @IsNumber()
  public tokenDecimal: number;
}

export class TransactionRequestDto {
  @IsString()
  public tokenAddress: string;

  @IsString()
  public tokenFrom: string;

  @IsString()
  public tokenTo: string;

  @IsString()
  public amount: string;

  @IsString()
  public time: string;

  @IsString()
  public signature: string;
}

export class UsdToEthRequestDto {
  @IsString()
  public usdAmount: string;
}
