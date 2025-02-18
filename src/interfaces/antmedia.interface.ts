import { ANTMEDIA_WEBHOOK_ACTION } from '_app/enums';

export interface AntmediaWebhook {
  _id?: string;
  appName: string;
  id: string;
  action: ANTMEDIA_WEBHOOK_ACTION;
  streamName: string;
  category: string;
  vodName: string;
  vodId: string;
  metadata: string;
  headers: object;
  createdAt: Date;
  updatedAt: Date;
}
