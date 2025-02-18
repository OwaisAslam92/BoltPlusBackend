import { STATUS } from '_app/enums';

import { Channel } from './channel.interface';

export interface ChannelCategory {
  _id: string;
  name: string;
  description?: string;
  background: string;
  icon?: string;
  countries: string[];
  languages: string[];
  channels?: Channel[];
  order: number;
  status: STATUS;
  createdAt: Date;
  updatedAt: Date;
}
