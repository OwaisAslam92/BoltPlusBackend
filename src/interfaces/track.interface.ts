import { STATUS } from '_app/enums';

import { SubCategory } from './category.interface';

export interface Impression {
  _id?: string;
  type: string;
  item: string;
  user: string;
  ipAddress: string;
  country: string;
  platform: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LiveView {
  _id?: string;
  type: string;
  originId: string;
  duration: number;
  user: string;
  ipAddress: string;
  country: string;
  platform: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface StreamRecord {
  _id?: string;
  user: string;
  url: string;
  title: string;
  description?: string;
  private?: boolean;
  thumbnail: string;
  thumbnails: string[];
  language?: string;
  views: number;
  streamSession: string;
  categories: SubCategory[] | string[];
  deleted: Boolean;
  createdAt: Date;
  updatedAt: Date;
}
