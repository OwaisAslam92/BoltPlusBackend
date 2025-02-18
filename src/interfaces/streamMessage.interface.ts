import { MESSAGE_TYPE } from '_app/enums';

import { GiphyObject } from './giphy.interface';
import { PollPayload } from './poll.interface';

export interface MessagePayload {
  message: string;
  draftContent?: string;
  type: MESSAGE_TYPE;
  poll?: PollPayload;
  giphy?: GiphyObject;
}

export interface StreamMessage {
  _id: string;
  stream: string;
  sender: string;
  type: string;
  message: string;
  giphy?: GiphyObject;
  draftContent: string;
  createdAt?: Date;
  updatedAt?: Date;
}
