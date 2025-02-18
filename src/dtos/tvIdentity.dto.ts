import { IsString } from 'class-validator';

export class TvIdentityDto {
  @IsString()
  public identity: string;
}
