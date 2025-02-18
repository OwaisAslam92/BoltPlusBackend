import { IsString } from 'class-validator';

import { PRODUCTS } from '_app/enums';

export class UserTrackObjectDto {
  @IsString()
  public name: string;

  @IsString()
  public code: string;

  @IsString()
  public product: PRODUCTS;
}
