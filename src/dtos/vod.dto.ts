import { IsString } from 'class-validator';

export class VodDto {
  @IsString()
  rawFileUrl: String;
}
