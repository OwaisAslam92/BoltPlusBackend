import * as Queue from 'bull';

import { JOB_NAMES, IO_REDIS_CONFIG as redis } from '_app/config';
import { SuspendAccountDto } from '_app/dtos';
import { MediaItem } from '_app/interfaces';
import { JobService } from '_app/services';

export const startLiveStreamingEmailJob = (streamerId: string) => {
  const queue = new Queue(JOB_NAMES.LIVE_STREAM_EMAIL_JOB, { redis });
  queue.process((job) => JobService.getInstance().sendLiveStreamingEmails(job));
  // job.clean(0, "delayed");
  queue.add(
    { streamerId },
    {
      jobId: `${Date.now()}-${streamerId}`,
      repeat: undefined,
      removeOnComplete: 100,
      removeOnFail: 50,
    },
  );
};

export const removeStreamFeedReferencesJob = ({ feedId, commentId }: { feedId?: string; commentId?: string }) => {
  const queue = new Queue(JOB_NAMES.STREAM_FEED_REMOVE_REFERENCES, { redis });
  queue.process((job) => JobService.getInstance().removeStreamFeedReference(job));
  queue.add(
    { feedId, commentId },
    {
      jobId: `${Date.now()}-stream-${feedId || commentId}`,
      repeat: undefined,
      removeOnComplete: 100,
      removeOnFail: 100,
    },
  );
};

export const removeNftFeedReferencesJob = ({ feedId, commentId }: { feedId?: string; commentId?: string }) => {
  const queue = new Queue(JOB_NAMES.NFT_FEED_REMOVE_REFERENCES, { redis });
  queue.process((job) => JobService.getInstance().removeStreamFeedReference(job));
  queue.add(
    { feedId, commentId },
    {
      jobId: `${Date.now()}-nft-${feedId || commentId}`,
      repeat: undefined,
      removeOnComplete: 100,
      removeOnFail: 100,
    },
  );
};

export const processFeedVideo = (data: { items: MediaItem[]; feedId: string; feedType: 'stream' | 'nft' }) => {
  const queue = new Queue(JOB_NAMES.FFMPEG_PROCESS_VIDEO_FEED, { redis });
  queue.add(
    { ...data },
    {
      jobId: `${Date.now()}-${data.feedType}-${data.feedId}`,
      repeat: undefined,
      removeOnComplete: 100,
      removeOnFail: 100,
    },
  );
};

export const handleStreamRecordFile = (data: { streamKey: string; key: string; status: string }) => {
  const queue = new Queue(JOB_NAMES.HANDLE_STREAM_RECORD_FILE, { redis });
  queue.process((job) => JobService.getInstance().handleStreamRecordFile(job));
  queue.add(
    { ...data },
    {
      jobId: `${Date.now()}-${data.streamKey}`,
      repeat: undefined,
      removeOnComplete: 100,
      removeOnFail: 100,
    },
  );
};

export const handleStreamPreviewFile = (data: { streamKey: string; key: string; status: string }) => {
  const queue = new Queue(JOB_NAMES.HANDLE_STREAM_PREVIEW_FILE, { redis });
  queue.process((job) => JobService.getInstance().handleStreamPreviewFile(job));
  queue.add(
    { ...data },
    {
      jobId: `${Date.now()}-${data.streamKey}`,
      repeat: undefined,
      removeOnComplete: 100,
      removeOnFail: 100,
    },
  );
};

export const handleRewindStreamRecordsAndFeed = (data: SuspendAccountDto) => {
  const queue = new Queue(JOB_NAMES.UPDATE_REWINDS, { redis });
  queue.process((job) => JobService.getInstance().updateRewind(job));
  queue.add(
    { ...data },
    {
      jobId: `${Date.now()}-${data.user}-${data.suspended}`,
      repeat: undefined,
      removeOnComplete: 100,
      removeOnFail: 100,
    },
  );
};

export const handleResetStreamKey = (data: { user: string; resetStreamKey: boolean }) => {
  const queue = new Queue(JOB_NAMES.UPDATE_REWINDS, { redis });
  queue.process((job) => JobService.getInstance().resetStreamKey(job));
  queue.add(
    { ...data },
    {
      jobId: `${Date.now()}-${data.user}`,
      repeat: undefined,
      removeOnComplete: 100,
      removeOnFail: 100,
    },
  );
};

export const handleSuspendAccountEmail = (data: SuspendAccountDto) => {
  const queue = new Queue(JOB_NAMES.UPDATE_REWINDS, { redis });
  queue.process((job) => JobService.getInstance().sendSuspendAccountEmail(job));
  queue.add(
    { ...data },
    {
      jobId: `${Date.now()}-${data.user}-${data.suspended}`,
      repeat: undefined,
      removeOnComplete: 100,
      removeOnFail: 100,
    },
  );
};
