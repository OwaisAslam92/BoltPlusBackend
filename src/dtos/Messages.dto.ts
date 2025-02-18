import { Type } from 'class-transformer';
import { IsEnum, IsMongoId, IsObject, IsOptional, IsString, ValidateIf } from 'class-validator';

import { MESSAGE_TYPE } from '_app/enums';
import { GiphyObject } from '_app/interfaces';

export class MessagesDto {
  @IsOptional()
  @IsMongoId()
  public lastMessageId: string;
}

export class MessagePayloadDto {
  @IsEnum(MESSAGE_TYPE, { message: 'Invalid message type' })
  type: MESSAGE_TYPE;

  @ValidateIf((e) => e.type === MESSAGE_TYPE.TEXT)
  @IsString()
  message: string;

  @IsOptional()
  @IsString()
  draftContent?: string;

  @IsOptional()
  @IsObject()
  public giphy: GiphyObject;

  // @ValidateIf((e) => e.type === MESSAGE_TYPE.POLL)
  // @IsNotEmptyObject()
  // @ValidateNested({ message: "Invalid poll format" })
  // @Type(() => NewPollDto)
  // poll: PollPayload;
}

export class MessageSearchDto {
  public query: string;

  public queryType: string;
}
