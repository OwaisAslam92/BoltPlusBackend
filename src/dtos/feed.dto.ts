import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  ValidateNested,
} from 'class-validator';

import { FEED_MEDIA_TYPE, FEED_SEARCH_ORDER, REACTION_TYPE, STATUS } from '_app/enums';
import { GiphyObject } from '_app/interfaces';

class BaseFeedCreateDto {
  @IsOptional()
  @IsString()
  public text: string;

  @IsOptional()
  @IsObject()
  public giphy: GiphyObject;

  @IsOptional()
  @IsString()
  public draftContent: string;

  @IsOptional()
  @IsEnum(STATUS, { message: 'Invalid status type' })
  public status: STATUS;

  @IsOptional()
  @IsUrl({}, { message: 'Invalid image url provided.' })
  @IsString()
  public image: string;

  @IsOptional()
  @IsUrl({}, { message: 'Invalid video url provided.' })
  @IsString()
  public video: string;
}

export class FeedSearchTypeDto {
  @IsEnum(FEED_SEARCH_ORDER, { message: 'Invalid order type' })
  @IsOptional()
  public orderBy: FEED_SEARCH_ORDER;
}

export class FeedCommentsPaginationQueryDto {
  @IsOptional()
  @IsNumber()
  public limit: number;

  @IsOptional()
  @IsMongoId()
  public lastCommentId: string;
}

export class FeedCommentsReplyPaginationQueryDto {
  @IsOptional()
  @IsNumber()
  public limit: number;

  @IsOptional()
  @IsMongoId()
  public lastReplyId: string;
}

export class MediaItemDto {
  @IsEnum(FEED_MEDIA_TYPE, { message: 'Invalid media type' })
  public type: FEED_MEDIA_TYPE;

  @IsUrl({}, { message: 'Invalid media url provided.' })
  @IsString()
  public url: string;

  @IsOptional()
  @IsString()
  public caption: string;

  @IsOptional()
  @IsNumber()
  public order: number;
}

export class StreamFeedCreateDto extends BaseFeedCreateDto {
  @IsOptional()
  @IsString()
  public rewind: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true, message: 'Invalid media array provided.' })
  @ArrayMaxSize(4)
  @Type(() => MediaItemDto)
  public items: MediaItemDto[];
}

export class NFTFeedCreateDto extends BaseFeedCreateDto {
  @IsOptional()
  @IsBoolean()
  public public: boolean;
}

export class FeedLikeDto {
  @IsOptional()
  @IsBoolean()
  public like: boolean;
}

export class FeedReactionDto {
  @IsEnum(REACTION_TYPE, { message: 'Invalid reaction type' })
  public type: REACTION_TYPE;
}

export class FeedCommentLikeDto extends FeedLikeDto {}

export class ReboltDto {
  @IsOptional()
  @IsString()
  public text: string;
}

export class FeedSearchDto {
  public query: string;

  public queryType: string;
}
