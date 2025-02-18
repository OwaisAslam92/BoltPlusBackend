import { IsArray, IsObject, IsOptional, IsString } from 'class-validator';

export class BlogDto {
  @IsString()
  public title: string;

  @IsString()
  public content: string;

  @IsObject()
  public metaData: any;

  @IsOptional()
  @IsArray()
  public categories: string[];

  @IsOptional()
  @IsString()
  public status: string;

  @IsOptional()
  @IsString()
  public createdAt: string;
}

export class BlogCategoryDto {
  @IsString()
  public name: string;

  @IsString()
  public coverImageUrl: string;
}

export class BlogHashtagDto {
  @IsString()
  public name: string;
}
