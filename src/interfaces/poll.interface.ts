import { PollEntityType, PollTime } from '_app/enums';

import { User } from './user.interface';

export interface PollQuestion {
  id: string;
  creator: string;
  entityType: PollEntityType;
  entityId: string;
  time: PollTime;
  text: string;
  voteInfo: User[];
  draftContent: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PollAnswer {
  id: string;
  poll: string;
  votes?: number;
  order: number;
  text: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PollVote {
  id: string;
  pollQuestion: string;
  pollAnswer: string;
  user: string;
}

export interface PollPayload extends PollQuestion {
  answers: Array<{
    id: string;
    text: string;
    order: number;
  }>;
}
