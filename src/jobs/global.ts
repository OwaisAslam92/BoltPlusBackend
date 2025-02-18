import * as Queue from 'bull';
import 'dotenv/config';
import * as express from 'express';
import ioredis from 'ioredis';
import mongoose from 'mongoose';
import 'reflect-metadata';

import { Env, JOB_NAMES, IO_REDIS_CONFIG as redis } from '_app/config';
import { IGDBService, JobService } from '_app/services';

const app = express();
const PORT = 5002;
app.listen(PORT, () => {
  console.log(`Background worker is running on port ${PORT}`);
});

// for health check
app.get('/', function (req, res) {
  res.send(`Background worker(internal) is running on port ${PORT}`);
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

/*
const liveStreamDailyReport = new Queue(JOB_NAMES.DAILY_LIVE_STREAM_REPORT, {
  redis,
});
*/
/*
liveStreamDailyReport.process((job) => JobService.getInstance().generateLiveStreamDailyReport(job));
liveStreamDailyReport.clean(0, 'wait');
liveStreamDailyReport.clean(0, 'delayed');
liveStreamDailyReport.add(
  {},
  {
    // every day
    repeat: { cron: '0 0 * * *' },

    // keep the history for a week
    removeOnComplete: 100,
    removeOnFail: 100,
  },
);

const liveStreamWeeklyReport = new Queue(JOB_NAMES.WEEKLY_LIVE_STREAM_REPORT, {
  redis,
});
liveStreamWeeklyReport.process((job) => JobService.getInstance().generateLiveStreamWeeklyReport(job));
liveStreamWeeklyReport.clean(0, 'wait');
liveStreamWeeklyReport.clean(0, 'delayed');
liveStreamWeeklyReport.add(
  {},
  {
    // every week
    repeat: { cron: '0 0 * * MON' },

    // keep the history for a week
    removeOnComplete: 100,
    removeOnFail: 100,
  },
);
*/

// const deleteOldStreamRecords = new Queue(JOB_NAMES.DELETE_OLD_STREAM_RECORD, {
//   redis,
// });
// deleteOldStreamRecords.process((job) => JobService.getInstance().deleteOldStreamRecords(job));
// deleteOldStreamRecords.clean(0, "delayed");
// deleteOldStreamRecords.add(
//   {},
//   {
//     // every day
//     repeat: { cron: "0 0 * * *" },

//     // keep the history for a week
//     removeOnComplete: 100,
//     removeOnFail: 100,
//   }
// );

const videoProcessJob = new Queue(JOB_NAMES.FFMPEG_PROCESS_VIDEO_FEED, { redis });
videoProcessJob.process((job) => JobService.getInstance().processFeedVideo(job));


const videoProcessVodJob = new Queue(JOB_NAMES.FFMPEG_PROCESS_VOD_FILES, { redis });
videoProcessVodJob.process((job) => JobService.getInstance().processVodVideo(job));


// sync games from IGDB
/*
const igdbJob = new Queue(JOB_NAMES.IGDB_SYNC, {
  redis,
});
igdbJob.process((job) => JobService.getInstance().syncIGDBGameIntoCategory(job));
igdbJob.clean(0, 'wait');
igdbJob.clean(0, 'delayed');
igdbJob.add(
  {},
  {
    repeat: { cron: `0 ${Env.IS_PROD ? 1 : 2} * * *` }, // on prod - every 1am, other: 2am daily
    removeOnComplete: 100,
    removeOnFail: 100,
  },
);

const igdbJob2 = new Queue(JOB_NAMES.FETCH_TOP_RATED_IGDB_GAMES_CATEGORIES, { redis });
igdbJob2.process((job) => JobService.getInstance().syncIGDBTopRatedCategories(job));
igdbJob2.clean(0, 'wait');
igdbJob2.clean(0, 'delayed');
igdbJob2.add(
  {},
  {
    repeat: { cron: `0 0 * * SUN` },
    removeOnComplete: 10,
    removeOnFail: 10,
  },
);

// Refresh trending list
const refreshTrendingJob = new Queue(JOB_NAMES.REFRESH_TRENDING_LIST, {
  redis,
});
refreshTrendingJob.process((job) => JobService.getInstance().refreshTrendingList(job));
refreshTrendingJob.clean(0, 'wait');
refreshTrendingJob.clean(0, 'delayed');
refreshTrendingJob.add(
  {},
  {
    repeat: { cron: `0 3 * * *` }, // every 3 am
    removeOnComplete: 10,
    removeOnFail: 10,
  },
);
*/
