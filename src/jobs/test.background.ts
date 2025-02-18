import * as Queue from 'bull';
import 'dotenv/config';
import * as express from 'express';
import ioredis from 'ioredis';
import mongoose from 'mongoose';
import 'reflect-metadata';

import { Env, JOB_NAMES, IO_REDIS_CONFIG as redis } from '_app/config';
import { JobService } from '_app/services';

const app = express();
const PORT = 5002;
app.listen(PORT, () => {
  console.log(`Background test worker is running on port ${PORT}`);
});

// for health check
app.get('/', function (req, res) {
  res.send(`Background worker(test) is running on port ${PORT}`);
});

mongoose.set('strictQuery', false);
mongoose.connect(Env.MONGO_PATH, (error) => {
  if (!error) {
    console.log('Database connected');
  }
});

const redisClient = new ioredis(redis);

redisClient.ping(async (err) => {
  if (err) {
    console.error('Redis connect error', err);
    return;
  }
  console.log(`Jobs HealthCheck is OK on ${new Date()}`);
});

// Refresh trending list
const testJob = new Queue(JOB_NAMES.TEST_JOB, {
  redis,
});
// testJob.process((job) => JobService.getInstance().syncBloombergContent(job));
testJob.clean(0, 'wait');
testJob.clean(0, 'delayed');
