import { IsString } from 'class-validator';

export class KucoinTransactionDto {
  @IsString()
  public apiKey: string;

  @IsString()
  public symbol: string;
}

export class KucoinVolumeDto {
  @IsString()
  public apiKey: string;

  @IsString()
  public symbol: string;

  @IsString()
  public tradeId: string;
}
