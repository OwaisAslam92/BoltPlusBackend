// Settings
// Dependencies
import * as bull from 'bull';
import * as express from 'express';
import * as basicAuth from 'express-basic-auth';

import { Env, IO_REDIS_CONFIG, JOB_NAMES } from '_app/config';

const bullArena = require('bull-arena');

export * as BoltPartialJobs from './partial';

const jobsList = Object.values(JOB_NAMES)
  .map((name) => ({ name }))
  .map((job) => ({
    type: 'bull',
    ...job,
    hostId: 'jobs',
    redis: IO_REDIS_CONFIG,
  }));

const arena = bullArena(
  {
    Bull: bull,
    queues: [...jobsList],
  },
  {
    basePath: '/jobs-dashboard',
    disableListen: true,
  },
);

export const initializeJobDashboard = (app: express.Application) => {
  app.use(
    '/jobs-dashboard',
    basicAuth({
      users: {
        [Env.JOB_USER_NAME]: Env.JOB_USER_PASSWORD,
      },
      challenge: true,
    }),
  );
  app.use('/', arena);
  return;
};
