import { AntmediaInstanceDto } from '_app/dtos';

import { Env } from '.';

export const BUCKETS = {
  BOLT_PLUS: {
    dev: 'boltplus-global',
    testing: 'boltplus-global',
    staging: 'boltplus-global',
    prod: 'boltplus-global',
  }[Env.APP_ENV],
  ANTMEDIA_LINEAR_VIDEOS: {
    dev: 'asia-sg-antmedia-linear-videos',
    testing: 'asia-sg-antmedia-linear-videos',
    staging: 'asia-sg-antmedia-linear-videos',
    prod: 'asia-sg-antmedia-linear-videos',
  }[Env.APP_ENV],
  LINEAR_VIDEOS: {
    dev: 'boltplus-global',
    testing: 'boltplus-global',
    staging: 'boltplus-global',
    prod: 'boltplus-global',
  }[Env.APP_ENV],
  IVS_RECORDS: {
    dev: 'staging-ivs-live-stream-record',
    testing: 'staging-ivs-live-stream-record',
    staging: 'staging-ivs-live-stream-record',
    prod: 'ivs-live-stream-record',
  }[Env.APP_ENV],
};
//https://d38ousqojhgkl4.cloudfront.net
export const CDN_URL = {
  S3_BOLT_PLUS: {
    dev: 'https://cdn.boltplus.tv/boltplus-global',
    testing: 'https://cdn.boltplus.tv/boltplus-global',
    staging: 'https://cdn.boltplus.tv/boltplus-global',
    prod: 'https://cdn.boltplus.tv/boltplus-global',
  }[Env.APP_ENV],
  LINEAR_VIDEOS: {
    dev: 'https://d3sbgfjiimi3o7.cloudfront.net',
    testing: 'https://d3sbgfjiimi3o7.cloudfront.net',
    staging: 'https://d3sbgfjiimi3o7.cloudfront.net',
    prod: 'https://d3sbgfjiimi3o7.cloudfront.net',
  }[Env.APP_ENV],
  IVS_LIVE_STREAM_RECORDS: {
    dev: 'https://staging-ivs-live-stream-record.s3.ap-northeast-1.amazonaws.com',
    testing: 'https://staging-ivs-live-stream-record.s3.ap-northeast-1.amazonaws.com',
    staging: 'https://staging-ivs-live-stream-record.s3.ap-northeast-1.amazonaws.com',
    prod: 'https://ds5odyfaeoblg.cloudfront.net',
  }[Env.APP_ENV],
  LINEAR_CHANNEL: {
    dev: 'https://d305rfkqzmgppu.cloudfront.net',
    testing: 'https://d305rfkqzmgppu.cloudfront.net',
    staging: 'https://d305rfkqzmgppu.cloudfront.net',
    prod: 'https://d2n9y32ewr4ef.cloudfront.net',
  }[Env.APP_ENV],
};

export const BUCKET_PUBLIC_URLS = {
  ANTMEDIA_LINEAR_VIDEOS: {
    dev: 'https://asia-sg-antmedia-linear-videos.s3.ap-southeast-1.amazonaws.com',
    testing: 'https://asia-sg-antmedia-linear-videos.s3.ap-southeast-1.amazonaws.com',
    staging: 'https://asia-sg-antmedia-linear-videos.s3.ap-southeast-1.amazonaws.com',
    prod: 'https://asia-sg-antmedia-linear-videos.s3.ap-southeast-1.amazonaws.com',
  }[Env.APP_ENV],
  IVS_LIVE_STREAM_RECORDS: {
    dev: 'https://staging-ivs-live-stream-record.s3.ap-northeast-1.amazonaws.com',
    testing: 'https://staging-ivs-live-stream-record.s3.ap-northeast-1.amazonaws.com',
    staging: 'https://staging-ivs-live-stream-record.s3.ap-northeast-1.amazonaws.com',
    prod: 'https://ivs-live-stream-record.s3.amazonaws.com',
  }[Env.APP_ENV],
  LINEAR_VIDEOS: {
    dev: 'https://cdn.boltplus.tv/boltplus-global',
    testing: 'https://cdn.boltplus.tv/boltplus-global',
    staging: 'https://cdn.boltplus.tv/boltplus-global',
    prod: 'https://cdn.boltplus.tv/boltplus-global',
  }[Env.APP_ENV],
};

export const ANTMEDIA_PRODUCTION_SERVER_IDS = {
  dev: [{ id: 'i-06e549c2d5c73fc79', region: 'Singapore' }],
  testing: [{ id: 'i-06e549c2d5c73fc79', region: 'Singapore' }],
  staging: [{ id: 'i-06e549c2d5c73fc79', region: 'Singapore' }],
  prod: [
    { id: 'i-06e549c2d5c73fc79', region: 'Singapore' },
    { id: 'i-0f75709d70e795736', region: 'London' },
    { id: 'i-01d6c553ab462760a', region: 'North California' },
  ],
}[Env.APP_ENV] as AntmediaInstanceDto[];

export const REGIONS: {
  [key in string]: string;
} = {
  Singapore: 'ap-southeast-1',
  London: 'eu-west-2',
  'North California': 'us-west-1',
};
