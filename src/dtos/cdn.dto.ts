import { IsIP, IsOptional, IsString } from 'class-validator';

export class CreateCdnDto {
  @IsString()
  public name: string;

  @IsIP()
  public origin: string;

  @IsString()
  public hostname: number;
}

export class UpdateCdnDto {
  @IsOptional()
  @IsString()
  public name: string;

  @IsOptional()
  @IsIP()
  public origin: string;

  @IsOptional()
  @IsString()
  public hostname: number;
}
