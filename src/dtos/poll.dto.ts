import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { PollTime } from '_app/enums';

export class PollAnswerCreateDto {
  @IsOptional()
  @IsString()
  public id: string;

  @IsString()
  public text: string;

  @IsOptional()
  @IsNumber()
  public order: number;
}

export class PollAnswerUpdateDto extends PollAnswerCreateDto {
  @IsOptional()
  @IsString()
  public text: string;
}

export class PollCreateDto {
  @IsString()
  public text: string;

  @IsOptional()
  @IsEnum(PollTime, { message: 'Invalid expire time format' })
  public time: PollTime;

  @IsOptional()
  @IsString()
  public draftContent: string;

  @IsArray()
  @ValidateNested({ each: true, message: 'Invalid answer array provided.' })
  @ArrayMinSize(2)
  @ArrayMaxSize(5)
  @Type(() => PollAnswerCreateDto)
  public answers: PollAnswerCreateDto[];
}

export class UpdatePollDto {
  @IsString()
  public text: string;

  @IsOptional()
  @IsEnum(PollTime, { message: 'Invalid expire time format' })
  public time: PollTime;

  @IsOptional()
  @IsString()
  public draftContent: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true, message: 'Invalid answer array provided.' })
  @ArrayMinSize(2)
  @ArrayMaxSize(5)
  @Type(() => PollAnswerUpdateDto)
  public answers: PollAnswerUpdateDto[];
}

export class PollVoteDto {
  @IsString()
  public poll: string;

  @IsString()
  public answer: string;
}

export class PollStatusDto {
  @IsBoolean()
  public active: boolean;
}
