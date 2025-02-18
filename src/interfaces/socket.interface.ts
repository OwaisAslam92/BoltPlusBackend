import { ROOM_TYPE } from '_app/enums';

export interface SOCKET_JOIN_PAYLOAD {
  channelType: ROOM_TYPE;
  channelId: string;
}
