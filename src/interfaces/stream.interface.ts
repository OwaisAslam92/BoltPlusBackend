import { StreamMuteTime } from '_app/enums';

export interface StreamMute {
  user: string;
  time: StreamMuteTime;
}

export interface StreamSession {
  id: string;
  moderators: Array<string>;
  mutes: Array<StreamMute>;
  streamer: string;
}

export interface StreamModerator {
  streamer: string;
  user: string;
  assigner: string;
}

export interface StreamBan {
  streamer: string;
  user: string;
  assigner: string;
}
