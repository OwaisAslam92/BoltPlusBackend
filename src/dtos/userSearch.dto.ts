import { IsEnum, IsOptional, IsString } from 'class-validator';

import { SEARCH_ORDER } from '_app/enums/user.enum';

export class UserSearchTypeDto {
  @IsEnum(SEARCH_ORDER, { message: 'Invalid order type' })
  @IsOptional()
  public orderBy: SEARCH_ORDER;
}
