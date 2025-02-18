import { IsString } from 'class-validator';

export class CampaignActionDto {
  @IsString()
  public action: string;
}
