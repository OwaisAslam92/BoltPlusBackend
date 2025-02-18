import { StreamMuteTime } from '_app/enums';
import { BaseService } from '_app/interfaces/baseService.interface';
import { getMutedUsersByChannel } from '_app/socket';

export class StreamMuteTimerService extends BaseService {
  private timer: NodeJS.Timer | null = null;
  private time: number; // time in sec
  private channelId: string; // streamer user id
  private user: string; // muted user

  constructor(channelId: string, user: string, time: StreamMuteTime) {
    super('stream-mute-timer-service');
    this.channelId = channelId?.toString();
    this.time = this.getNubmerTime(time);
    this.user = user?.toString();
  }

  private startTimer() {
    this.stopTimer();
    let count = 0;
    this.timer = setInterval(() => {
      count += 1000;
      if (count === this.time) {
        this.finishMute();
      }
    }, 1000);
  }

  private stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private getNubmerTime(time: StreamMuteTime) {
    return Number(time?.slice(0, -1)) * 60 * 1000; // minutes
    // return Number(time?.slice(0, -1)) * 1000; // sec
  }

  public async startMute(newTime?: StreamMuteTime) {
    if (newTime) {
      this.time = this.getNubmerTime(newTime);
    }

    const mutedUsersByChannel = getMutedUsersByChannel().get(this.channelId) || [];

    if (!mutedUsersByChannel?.includes(this.user)) {
      getMutedUsersByChannel().set(this.channelId, [...mutedUsersByChannel, this.user]);
    }

    if (this.time === 0) {
      // Permanently banned
      return;
    }

    this.startTimer();
  }

  public async finishMute() {
    this.stopTimer();

    const mutedUsersByChannel = getMutedUsersByChannel().get(this.channelId) || [];
    getMutedUsersByChannel().set(
      this.channelId,
      mutedUsersByChannel?.filter((item) => item !== this.user),
    );
  }
}
