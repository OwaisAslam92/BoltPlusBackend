import { STATUS } from '_app/enums';

export interface Click {
  _id: string;
  campaign: string;
  ipAddress: string;
  referer: string;
  user: string;
  firebaseUid: string;
  action: string;
  metadata: any;
  createdAt: Date;
}

export interface CampaignImpression {
  _id: string;
  campaign: string;
  ipAddress: string;
  referer: string;
  metadata: any;
  createdAt: Date;
}

export interface Campaign {
  _id: string;
  name: string;
  description: string;
  targetUrl: string;
  shortUrl: string;
  startDate: string;
  endDate: string;
  platform: string;
  status: STATUS;
  createdAt: string;
  updatedAt: Date;
}
