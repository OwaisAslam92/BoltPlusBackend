export enum ANTMEDIA_WEBHOOK_ACTION {
  LIVE_STREAM_STARTED = 'liveStreamStarted',
  LIVE_STREAM_ENDED = 'liveStreamEnded',
  VOD_READY = 'vodReady',
  ENDPOINT_FAILED = 'endpointFailed',
  PUBLISH_TIMEOUT_ERROR = 'publishTimeoutError',
  ENCODER_NOT_OPENED_ERROR = 'encoderNotOpenedError',
  PLAY_STOP = 'playStop',
  PLAY_START = 'playStart',
}

export enum ANTMEDIA_APP_NAME {
  CONFERENCE = 'Conference',
  DUGOUT = 'Dugout',
  HLSFW = 'HLSFW',
  LINEAR = 'Linear',
  LIVE = 'Live',
  RTMP = 'RTMP',
  RTMPTEST = 'RTMPTEST',
  YOUTUBE = 'YouTube',
}
