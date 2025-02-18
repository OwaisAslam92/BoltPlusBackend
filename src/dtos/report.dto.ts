import { IsEnum, IsMongoId, IsOptional, IsString, ValidateIf } from 'class-validator';

import { REPORT_TYPE } from '_app/enums';

export class ReportDto {
  @IsString()
  public reason: string;

  @IsOptional()
  @IsEnum(REPORT_TYPE, { message: 'Invalid entity type' })
  public entityType: string;

  @ValidateIf((e) => !!e.entityType)
  @IsMongoId()
  public entityId: string;

  @IsOptional()
  @IsString()
  public content: string;
}
