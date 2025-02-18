import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class NftProfileDto {
  @IsOptional()
  @IsString()
  public contractAddress: string;

  @IsString()
  public slug: string;

  @IsString()
  public nftId: string;

  @IsString()
  public host: string;
}

export class NftFollowDto {
  @IsBoolean()
  public follow: boolean;
}

export class NftOrder {
  @IsNumber()
  public order: number;
}
