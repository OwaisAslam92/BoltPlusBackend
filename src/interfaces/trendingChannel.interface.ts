import { STATUS } from '_app/enums';

export interface TrendingChannel {
  id: string;
  channel: string;
  status: STATUS;
  order?: number;
  createdAt?: Date;
  updatedAt?: Date;
}
