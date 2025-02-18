import { STATUS } from '_app/enums';

export interface CircularIcon {
  _id: string;
  channel: string;
  order: number;
  status: STATUS;
  createdAt: Date;
  updatedAt: Date;
}
