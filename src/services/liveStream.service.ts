import { AssignModertorDto, BanUserDto, MuteUserDto, UnMuteUserDto } from '_app/dtos';
import { ROOM_TYPE, StreamMuteTime } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { User } from '_app/interfaces';
import { BaseService } from '_app/interfaces/baseService.interface';
import { BoltPartialJobs } from '_app/jobs';
import {
  streamBanModel,
  streamModeratorModel,
  streamProfileModel,
  streamRecordModel,
  streamSessionModel,
  userModel,
} from '_app/models';
import { getLiveViewsByChannel, getModeratorsByChannel, getMutedUsersByChannel } from '_app/socket';
import { SocketNotifier } from '_app/utils';

import { ElasticService } from './elastic.service';
import { NotificationService } from './notification.service';
import { StreamMuteTimerService } from './streamMuteTimer.service';

export class LiveStreamService extends BaseService {
  static _sharedInstance: LiveStreamService = null;
  private user = userModel;
  private streamSession = streamSessionModel;
  private streamProfile = streamProfileModel;
  private streamModerator = streamModeratorModel;
  private streamBan = streamBanModel;
  private muteTimers: Map<string, Map<string, StreamMuteTimerService>> = new Map(); // <channelId, <mutedUserId, timer>
  private notificationService = NotificationService.getInstance();
  private elasticService = ElasticService.Instance;

  public channelLiveViewsCount: Map<string, number> = new Map(); // <channelId, liveViewers>

  constructor() {
    super('live-stream-service');
  }

  public static get Instance() {
    if (!LiveStreamService._sharedInstance) {
      LiveStreamService._sharedInstance = new LiveStreamService();
    }
    return LiveStreamService._sharedInstance;
  }

  private async checkMuteOrBanPermission(user: User, data: BanUserDto | MuteUserDto | UnMuteUserDto) {
    if (!(await this.user.findById(data.streamer))) {
      throw new HttpException(404, 'Streamer not found.');
    }

    if (!(await this.user.findById(data.user))) {
      throw new HttpException(404, 'User not found.');
    }

    const moderator = await this.streamModerator.findOne({ streamer: data.streamer, user: data.user });
    const hasPermission = moderator || user.id?.toString() === data.streamer;

    if (!hasPermission) {
      throw new HttpException(403, "You don't have permission.");
    }
    return moderator;
  }

  private startMuteTimer(data: MuteUserDto) {
    const timer = this.muteTimers.get(data.streamer)?.get(data.user);
    if (timer) {
      timer.startMute(data.time);
    } else {
      const streamMuteTimer = new StreamMuteTimerService(data.streamer, data.user, data.time);
      const newTimer = new Map();
      this.muteTimers.set(data.streamer, newTimer.set(data.user, streamMuteTimer));
      streamMuteTimer.startMute();
    }
  }

  private stopMuteTimer(data: UnMuteUserDto) {
    // finish mute timer if it's running
    this.muteTimers.get(data.streamer)?.get(data.user)?.finishMute();
    this.muteTimers.get(data.streamer)?.delete(data.user);
  }

  private async loadModerators(streamer: string) {
    const moderators = await this.streamModerator.find({ streamer });
    getModeratorsByChannel().set(
      streamer,
      moderators.map((item) => item.user?.toString()),
    );
    SocketNotifier.notifyStreamModerators(
      streamer,
      moderators.map((item) => item.user?.toString()),
    );
  }

  private cleanMutes(userId: string) {
    for (const [_, timers] of this.muteTimers) {
      for (const [_, timer] of timers) {
        timer.finishMute();
      }
    }
    this.muteTimers.delete(userId);
    getMutedUsersByChannel().delete(userId?.toString());
  }

  public async handleUserLiveStream(userId: string, isLive: boolean) {
    const user = await this.user.findById(userId);

    if (isLive) {
      const streamSession = await this.streamSession.create({ mutes: [], streamer: userId });
      const liveCount = await getLiveViewsByChannel(ROOM_TYPE.STREAM, userId);
      const streamProfile = await this.streamProfile.findOneAndUpdate(
        { user: userId },
        { isLive: true, streamSession: streamSession.id, lastStreamSession: streamSession.id, liveCount },
        { new: true },
      );
      this.elasticService.updateIndex({
        index: 'users',
        id: user.id,
        doc: { isLive: true, streamUrl: streamProfile.url, streamThumbnail: streamProfile.thumbnail },
      });

      BoltPartialJobs.startLiveStreamingEmailJob(user.id);
      this.notificationService.saveLiveEvent(user.id);

      // load moderators into socket server cache
      await this.loadModerators(userId?.toString());
    } else {
      const streamProfile = await this.streamProfile.findOneAndUpdate(
        { user: userId },
        { isLive: false, streamSession: null },
        { new: true },
      );
      this.elasticService.updateIndex({
        index: 'users',
        id: user.id,
        doc: { isLive: false, streamUrl: streamProfile.url, streamThumbnail: streamProfile.thumbnail },
      });

      // remove timers and socket cache
      this.cleanMutes(userId?.toString());

      // no need to clean moderators
    }

    return user;
  }

  public async assignModerator(user: User, data: AssignModertorDto) {
    if (user?.id?.toString() !== data.streamer) {
      throw new HttpException(403, "You don't have permission.");
    }

    if (!(await this.user.findById(data.streamer))) {
      throw new HttpException(404, 'Streamer not found.');
    }

    if (!(await this.user.findById(data.user))) {
      throw new HttpException(404, 'Moderator not found.');
    }

    if (await this.streamBan.findOne({ streamer: data.streamer, user: data.user })) {
      throw new HttpException(404, 'User is banned, please remove the ban first.');
    }

    if (data.status) {
      await this.streamModerator.findOneAndUpdate(
        { streamer: data.streamer, user: data.user },
        { user: data.user, assigner: user.id },
        { upsert: true },
      );
      await this.streamBan.findOneAndDelete({ streamer: data.streamer, user: data.user });

      SocketNotifier.notifyModeratorAssign(data.user);
    } else {
      await this.streamModerator.findOneAndDelete({ streamer: data.streamer, user: data.user });

      SocketNotifier.notifyModeratorRevoke(data.user);
    }

    await this.loadModerators(data.streamer);
    return;
  }

  public async banUser(user: User, data: BanUserDto) {
    const moderator = await this.checkMuteOrBanPermission(user, data);

    if (data.status) {
      if (user.id?.toString() === data.streamer && moderator) {
        // remove user in case of moderator from moderator list
        await this.streamModerator.findOneAndDelete({ streamer: data.streamer, user: data.user });

        // broadcast moderators
        const moderators = await this.streamModerator.find({ streamer: data.streamer });
        SocketNotifier.notifyStreamModerators(
          data.streamer,
          moderators.map((item) => item.user?.toString()),
        );
      }

      await this.streamBan.findOneAndUpdate(
        { streamer: data.streamer, user: data.user },
        { user: data.user, assigner: user.id },
        { upsert: true },
      );

      this.startMuteTimer({ streamer: data.streamer, user: data.user, time: StreamMuteTime['0m'] });

      SocketNotifier.notifyBannedMessage(data.user);
    } else {
      await this.streamBan.findOneAndDelete({ streamer: data.streamer, user: data.user });

      SocketNotifier.notifyUnBannedMessage(data.user);

      this.stopMuteTimer({ streamer: data.streamer, user: data.user });
    }

    return;
  }

  public async getMutedUsers(userId: string) {
    const streamProfile = await this.streamProfile.findOne({ user: userId });
    const streamSession = await this.streamSession
      .findById(streamProfile?.streamSession)
      .populate({ path: 'mutes', populate: 'user' });

    return streamSession?.mutes || [];
  }

  public async muteUser(user: User, data: MuteUserDto) {
    await this.checkMuteOrBanPermission(user, data);
    const streamProfile = await this.streamProfile.findOne({ user: data.streamer });
    if (!streamProfile.isLive || !streamProfile.streamSession) {
      throw new HttpException(404, 'Live stream is not started yet.');
    }
    const streamSession = await this.streamSession.findById(streamProfile.streamSession);

    if (streamSession.mutes?.some((item) => item.user?.toString() === data.user)) {
      streamSession.mutes = streamSession.mutes?.filter((item) => item.user?.toString() !== data.user);
    }

    streamSession.mutes = [...streamSession.mutes, { time: data.time, user: data.user }];
    await streamSession.save();

    this.startMuteTimer(data);

    return;
  }

  public async unMuteUser(user: User, data: UnMuteUserDto) {
    await this.checkMuteOrBanPermission(user, data);
    const streamProfile = await this.streamProfile.findOne({ user: data.streamer });
    if (!streamProfile.isLive || !streamProfile.streamSession) {
      throw new HttpException(404, 'Live stream is not started yet.');
    }
    const streamSession = await this.streamSession.findById(streamProfile.streamSession);

    streamSession.mutes = streamSession.mutes?.filter((item) => item.user?.toString() !== data.user);
    await streamSession.save();

    this.stopMuteTimer(data);

    return;
  }

  public async getLiveStreamModerators(userId: string) {
    const data = await this.streamModerator.find({ streamer: userId }).populate('user');
    return data.map((item) => item.user);
  }

  public async getLiveStreamBannedUsers(userId: string) {
    const data = await this.streamBan.find({ streamer: userId }).populate('user');
    return data.map((item) => item.user);
  }

  public async updateStreamSessionLiveCount(type: ROOM_TYPE, id: string, count: number) {
    this.channelLiveViewsCount.set(id?.toString(), count);
    try {
      if (type === ROOM_TYPE.STREAM) {
        await this.streamProfile.findOneAndUpdate({ user: id, isLive: true }, { liveCount: count });
      } else if (type === ROOM_TYPE.CHANNEL) {
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  public getLiveViewsByChannel(id: string) {
    return this.channelLiveViewsCount.get(id?.toString()) || 0;
  }

  private addZero = (n: number) => {
    if (n > 9) {
      return n;
    } else {
      return `0${n}`;
    }
  };
}
