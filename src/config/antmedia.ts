import { Env } from '.';

export const STREAM = {
  PUBLISH_URL: {
    dev: 'rtmp://staging.rtmp.boltplus.tv',
    testing: 'rtmp://staging.rtmp.boltplus.tv',
    staging: 'rtmp://staging.rtmp.boltplus.tv',
    prod: 'rtmp://rtmp.boltplus.tv',
  }[Env.APP_ENV],
  PLAY_URL: {
    dev: 'https://staging.stream.boltplus.tv',
    testing: 'https://staging.stream.boltplus.tv',
    staging: 'https://staging.stream.boltplus.tv',
    prod: 'https://stream.boltplus.tv',
  }[Env.APP_ENV],
};

export const API_URL = {
  dev: 'https://staging.stream.boltplus.tv',
  testing: 'https://staging.stream.boltplus.tv',
  staging: 'https://staging.stream.boltplus.tv',
  prod: 'https://stream.boltplus.tv',
}[Env.APP_ENV];
