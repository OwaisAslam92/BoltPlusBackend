import { RedisOptions } from 'ioredis';

import { Env } from '.';

const redisUrl = process.env.REDIS_URL || "";

// console.log("Using REDIS_URL:", redisUrl);

// Ensure REDIS_URL exists before attempting to split
if (!redisUrl) {
    throw new Error("ERROR: REDIS_URL is not set! Check your .env file.");
}

// Extract host and port safely
let redisHost: string, redisPort: number;

// If REDIS_URL contains '@', split using it
if (redisUrl.includes('@')) {
    const redisParts = redisUrl.split('@')[1].split(':');
    redisHost = redisParts[0]; // Extract hostname
    redisPort = Number(redisParts[1]) || 6379; // Default port if missing
} else {
    const redisParts = redisUrl.replace("redis://", "").split(':');
    redisHost = redisParts[0];
    redisPort = Number(redisParts[1]) || 6379; // Default port
}

export const IO_REDIS_CONFIG: RedisOptions = {
  host: redisHost,
  port: redisPort,
  password: process.env.REDIS_PASSWORD,
  tls: {}, // Keep this if required, otherwise set to undefined or remove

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

// console.log("Final Redis Config:", IO_REDIS_CONFIG);