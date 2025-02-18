import { mongo } from 'mongoose';

import { MESSAGE_TYPE } from '_app/enums';
import { MessagePayload, User } from '_app/interfaces';

export const createLiveStreamChatObject = (roomId: string, user: User, payload: MessagePayload) => {
  const messageId = new mongo.ObjectId();
  const hasTextType = payload?.type === MESSAGE_TYPE.TEXT || payload?.type === MESSAGE_TYPE.GIPHY;
  const data = {
    stream: roomId,
    message: hasTextType ? payload?.message : undefined,
    draftContent: hasTextType ? payload?.draftContent : undefined,
    giphy: payload?.giphy,
    type: payload?.type,
    sender: user,
    createdAt: new Date(),
    updatedAt: new Date(),
    id: messageId,
  };
  return data;
};

export const createLiveChannelChatObject = (roomId: string, user: User, payload: MessagePayload) => {
  const messageId = new mongo.ObjectId();
  const hasTextType = payload?.type === MESSAGE_TYPE.TEXT || payload?.type === MESSAGE_TYPE.GIPHY;
  const data = {
    channel: roomId,
    message: hasTextType ? payload?.message : undefined,
    draftContent: hasTextType ? payload?.draftContent : undefined,
    giphy: payload?.giphy,
    type: payload?.type,
    sender: user,
    createdAt: new Date(),
    updatedAt: new Date(),
    id: messageId,
  };
  return data;
};

export const createNFTChatObject = (roomId: string, user: User, payload: MessagePayload) => {
  const messageId = new mongo.ObjectId();
  const data = {
    nft: roomId,
    message: payload.type === MESSAGE_TYPE.TEXT ? payload?.message : undefined,
    draftContent: payload.type === MESSAGE_TYPE.TEXT ? payload?.draftContent : undefined,
    giphy: payload?.giphy,
    type: payload?.type,
    sender: user,
    createdAt: new Date(),
    updatedAt: new Date(),
    id: messageId,
  };
  return data;
};
