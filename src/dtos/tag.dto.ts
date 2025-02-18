import { IsNumber, IsOptional, IsString } from 'class-validator';

export class TagDto {
  @IsString()
  public name: string;
}

export class AddTrendingTagDto {
  @IsString()
  public tagId: string;

  @IsOptional()
  @IsNumber()
  public order: number;
}
