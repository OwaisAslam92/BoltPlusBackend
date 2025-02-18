import { IsArray, IsOptional, IsString } from 'class-validator';

export class EpgDto {
  @IsString()
  public channel: string;
}
