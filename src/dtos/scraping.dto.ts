import { IsUrl } from 'class-validator';

export class ScrapingDto {
  @IsUrl({}, { message: 'Invalid URL provided' })
  public url: string;
}
