import { IsString } from 'class-validator';

export class UserTrackDto {
  @IsString()
  public code: string;

  @IsString()
  public device: string;

  @IsString()
  public session: string;
}
