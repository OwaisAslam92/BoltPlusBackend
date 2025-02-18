import { STATUS } from '_app/enums';

export interface Program {
  _id: string;
  epg: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  country: string;
  city: string;
  status: STATUS;
  createdAt: Date;
  updatedAt: Date;
  cmsId?: string;
}
