import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

import { BoltWallet } from '_app/enums';

export class WalletConnectDto {
  @IsString()
  @IsNotEmpty()
  public walletAddress: string;

  @IsNotEmpty()
  @IsEnum(BoltWallet, { message: 'Invalid wallet type' })
  public wallet: BoltWallet;
}

export class WalletAddressDto {
  @IsString()
  @IsNotEmpty()
  public walletAddress: string;
}

export class WalletLoginDto extends WalletAddressDto {
  @IsString()
  @IsNotEmpty()
  public walletAddress: string;

  @IsString()
  @IsNotEmpty()
  public signature: string;

  @IsNotEmpty()
  @IsEnum(BoltWallet, { message: 'Invalid wallet type' })
  public wallet: BoltWallet;
}
