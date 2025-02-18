import { IsString } from 'class-validator';

export class UserActivityDto {
  @IsString()
  public event: string;
}
