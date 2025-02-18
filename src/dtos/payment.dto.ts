import { IsNotEmpty, IsString } from 'class-validator';

export class AvailableBalanceRequestDto {
  @IsNotEmpty()
  @IsString()
  public requester: string;

  @IsNotEmpty()
  @IsString()
  public requesterType: string;
}
