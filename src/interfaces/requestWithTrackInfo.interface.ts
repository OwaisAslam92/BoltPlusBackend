import { Request } from 'express';

import { TrackInfo } from './trackInfo.interface';
import { User } from './user.interface';

export interface RequestWithTrackInfo extends Request {
  user: User;
  device?: string;
  trackInfo: TrackInfo;
}
