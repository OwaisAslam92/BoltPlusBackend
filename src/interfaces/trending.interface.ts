import { TRENDING_TYPE } from '_app/enums';

import { IBaseModel } from './base.interface';

export interface ITrending extends IBaseModel {
  type: TRENDING_TYPE;
  entity: string;
  streams: number;
  views: number;
  posts: number;
  comments: number;
  order: number;
}
