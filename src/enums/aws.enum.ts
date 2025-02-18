export enum AWS_S3_WEBHOOK_OPTION {
  STREAM = 'stream',
  PREVIEW = 'preview',
}

export enum AWS_SERVICES {
  S3 = 's3',
  IVS = 'ivs',
}

export enum AWS_IVS_DETAIL_TYPE {
  STREAM_STATE_CHANGE = 'IVS Stream State Change',
  STREAM_HEALTH_CHANGE = 'IVS Stream Health Change',
  LIMIT_BREACH = 'IVS Limit Breach',
  RECORDING_STATE_CHANGE = 'IVS Recording State Change',
  STAGE_UPDATE = 'IVS Stage Update',
}

export enum AWS_IVS_STREAM_STATE {
  SESSION_CREATED = 'Session Created',
  SESSION_ENDED = 'Session Ended',
  STREAM_START = 'Stream Start',
  STREAM_END = 'Stream End',
  STREAM_FAILURE = 'Stream Failure',
}

export enum AWS_IVS_RECORDING_STATE {
  RECORDING_START = 'Recording Start',
  RECORDING_END = 'Recording End',
  RECORDING_START_FAILURE = 'Recording Start Failure',
  RECORDING_END_FAILURE = 'Recording End Failure',
}

export enum AWS_REGIONS {
  US_EAST_N_VERGINIA = 'us-east-1',
  ASIA_PACIFIC_SINGAPORE = 'ap-southeast-1',
  ASIA_PACIFIC_TOKYO = 'ap-northeast-1',
}
