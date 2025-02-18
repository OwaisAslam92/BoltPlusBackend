import { IsNumber, IsOptional, IsString, IsUrl } from 'class-validator';

export class ChannelCategoryDto {
  @IsString()
  public name: string;

  @IsOptional()
  @IsString()
  public subtitle: string;

  @IsString()
  public description: string;

  @IsUrl({}, { message: 'Invalid background image url provided' })
  @IsString()
  public background: string;

  @IsOptional()
  @IsUrl({}, { message: 'Invalid icon url provided' })
  @IsString()
  public icon: string;

  @IsString()
  public status: string;
}

export class CategoryOrderDto {
  @IsNumber()
  public order: number;
}
