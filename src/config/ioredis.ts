import { RedisOptions } from 'ioredis';

import { Env } from '.';

export const IO_REDIS_CONFIG: RedisOptions = {

  host: process.env.REDIS_URL.split('@')[1]?.split(':')[0],
  port: Number(process.env.REDIS_URL?.split?.('://')?.[1]?.split?.(':')?.[2] || 6739),
  password: process.env.REDIS_PASSWORD,
  tls: {},
  db: 0,
  

//host: 'db-caching-lon1-76618-do-user-7661650-0.k.db.ondigitalocean.com',
//port: Number('25061'),
//password: "AVNS_1Ak8IMwHP57vf0JXrX-",
//  host: 'db-caching-lon1-76618-do-user-7661650-0.k.db.ondigitalocean.com',
//  port: Number('25061'),
//  password: "AVNS_1Ak8IMwHP57vf0JXrX-",

maxRetriesPerRequest: null, // Retry 5 times before failing
enableReadyCheck: false,
  reconnectOnError: (err) => {
    // https://github.com/luin/ioredis#reconnect-on-error
    if (err && err.message && err.message.includes('READONLY')) {
      return true;
    }

    return false;
  },
};
