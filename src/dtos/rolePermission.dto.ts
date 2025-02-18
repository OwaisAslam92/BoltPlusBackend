import { IsArray, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class PermissionDto {
  @IsString()
  public name: string;

  @IsOptional()
  @IsString()
  public description: string;

  @IsString()
  public slug: string;

  @IsString()
  public group: string;

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  public roles: string[];
}

export class AdminRoleDto {
  @IsString()
  public name: string;

  @IsOptional()
  @IsString()
  public description: string;

  @IsArray()
  public permissions: string[];
}
