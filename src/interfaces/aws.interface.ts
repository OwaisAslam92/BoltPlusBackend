export interface AwsS3Webhook {
  _id?: string;
  eventVersion: string;
  eventSource: string;
  awsRegion: string;
  eventTime: Date;
  eventName: string;
  userIdentity: object;
  requestParameters: object;
  responseElements: object;
  s3: object;
  headers: object;
  createdAt: Date;
}

export interface AwsIvsWebhook {
  _id?: string;
  version: string;
  eventId: string;
  'detail-type': string;
  source: string;
  account: string;
  time: Date;
  region: string;
  resources: string[];
  detail: object;
  createdAt: Date;
}
