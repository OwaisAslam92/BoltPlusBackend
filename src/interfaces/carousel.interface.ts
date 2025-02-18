import { CAROUSEL_CONTENT_TYPE, CAROUSEL_SOURCE_TYPE, STATUS } from '_app/enums';

export interface Carousel {
  _id?: string;
  title: string;
  contentType: CAROUSEL_CONTENT_TYPE;
  content: string;
  sourceType: CAROUSEL_SOURCE_TYPE;
  source: string;
  order: number;
  status: STATUS;
  createdAt: Date;
  updatedAt: Date;
}
