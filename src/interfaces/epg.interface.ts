import { STATUS } from '_app/enums';

export interface Epg {
  _id: string;
  channel: string;
  status: STATUS;
  createdAt: Date;
  updatedAt: Date;
}
