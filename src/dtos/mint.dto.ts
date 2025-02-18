import { IsString } from 'class-validator';

export class MintDto {
  public name: string;

  public tokenUri: string;

  public walletAddress: string;
}

export class NftNameDto {
  public name: string;
}
