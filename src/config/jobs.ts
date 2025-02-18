import { Env } from '.';

enum BASE_JOB_NAMES {
  LIVE_STREAM_EMAIL_JOB = 'Live Streaming Email Notification',
  STREAM_FEED_REMOVE_REFERENCES = 'Remove Stream Feed References', // delete stream feed reactions, comments, replies, etc
  NFT_FEED_REMOVE_REFERENCES = 'Remove Nft Feed References', // delete nft feed reactions, comments, replies, etc
  FFMPEG_PROCESS_VIDEO_FEED = 'FFMPEG Process Video Feed', // process stream, nft feed video posts
  FFMPEG_PROCESS_VOD_FILES = 'FFMPEG Process Video Files',
  HANDLE_STREAM_RECORD_FILE = 'Handle Stream Record File', // handle stream record file
  HANDLE_STREAM_PREVIEW_FILE = 'Handle Stream Preview File', // handle stream preview file
  DAILY_LIVE_STREAM_REPORT = 'Send daily live stream report to slack',
  WEEKLY_LIVE_STREAM_REPORT = 'Send weekly live stream report to slack',
  // DELETE_OLD_STREAM_RECORD = "Delete stream record file older than 5 days",
  IGDB_SYNC = 'IGDB Category Sync',
  // REFRESH TRENDING ENTITIES
  REFRESH_TRENDING_LIST = 'Refresh trending entities',
  UPDATE_REWINDS = "Update stream records according user's suspenstion state",
  FETCH_TOP_RATED_IGDB_GAMES_CATEGORIES = 'Fetch Top Rated IGDB Game Categories',
}

function getJobNames(env: typeof Env): typeof BASE_JOB_NAMES & { TEST_JOB?: string } {
  return {
    ...BASE_JOB_NAMES,
    ...(env.IS_DEV && { TEST_JOB: 'Test Job' }),
  };
}

export const JOB_NAMES = getJobNames(Env);
export type JOB_NAMES = keyof typeof JOB_NAMES;

if (Env.IS_DEV) {
  JOB_NAMES['TEST_JOB'] = 'Test Job';
}
