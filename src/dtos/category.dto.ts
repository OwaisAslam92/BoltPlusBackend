import { IsArray, IsNumber, IsObject, IsOptional, IsString, IsUrl } from 'class-validator';

export class CategoryDto {
  @IsString()
  public name: string;

  @IsOptional()
  @IsString()
  public slug: string;

  @IsOptional()
  @IsString()
  public description: string;

  @IsObject()
  public thumbnails: object;

  @IsOptional()
  @IsUrl({}, { message: 'Invalid icon url provided' })
  @IsString()
  public icon: string;

  @IsOptional()
  @IsArray()
  public tags: string[];

  @IsString()
  public status: string;
}

export class SubCategoryDto extends CategoryDto {
  @IsString()
  public category: string;
}
