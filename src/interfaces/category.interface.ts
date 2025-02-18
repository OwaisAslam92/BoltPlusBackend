import { STATUS } from '_app/enums';

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  thumbnails?: any;
  icon?: string;
  order: number;
  status: STATUS;
  partner: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SubCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  thumbnails?: any;
  icon?: string;
  order: number;
  status: STATUS;
  tags: string[];
  partner: string;
  partnerContentLink?: string;
  category: string | Category;
  orderInParent: number;
  views: number;
  posts: number;
  streams: number;
  createdAt: Date;
  updatedAt: Date;
}
