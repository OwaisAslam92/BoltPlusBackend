import { IBaseModel } from './base.interface';

export interface IBloombergChannel extends IBaseModel {
  guid: string;
  title: string;
  slug: string;
  description: string;
  thumbnail: string;
  pubDate: string;
  category: string;
  media: {
    url: string;
    type: string;
    duration: number;
  };
  subTitle: {
    type: string;
    lang: string;
    url: string;
  };
}
