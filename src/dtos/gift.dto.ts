import { IsNumber, IsString, IsUrl } from 'class-validator';

export class GiftDto {
  @IsString()
  public name: string;

  @IsUrl({}, { message: 'Invalid URL provided' })
  @IsString()
  public image: string;

  @IsNumber()
  public price: number;
}
