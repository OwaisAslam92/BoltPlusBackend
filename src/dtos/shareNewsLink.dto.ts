import { IsNotEmpty, IsString } from 'class-validator';

export class ShareNewsLinkDto {
  @IsString()
  @IsNotEmpty()
  public link: string;
}
