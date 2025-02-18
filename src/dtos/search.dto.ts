import { IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export enum SearchType {
  channel = 'channel',
  radio = 'radio',
  user = 'user',
  tag = 'tag',
  category = 'category',
}

export class SearchQueryDto {
  @IsNotEmpty()
  @IsString()
  public query: string;

  @IsEnum(SearchType, { message: 'Invalid search type' })
  @IsOptional()
  public type: SearchType;
}
