import { Socket } from 'socket.io';

import { EVENT_TYPE, MESSAGE_TYPE, ROOM_TYPE, SOCKET_NOTIFY_TYPE, SOCKET_ROOM } from '_app/enums';
import { getSocketClients, getSocketConnection } from '_app/socket';

export class SocketNotifier {
  public static notifyTransactionEvent(socket: Socket, payload: any) {
    if (!socket) {
      return;
    }
    socket.emit(EVENT_TYPE.NOTICE, { ...payload, socketNotifyType: SOCKET_NOTIFY_TYPE.TRANSACTION });
  }

  public static notifyPollStartEvent(roomId: string, payload: any) {
    getSocketConnection()
      ?.socketServer?.to(roomId)
      ?.emit(EVENT_TYPE.NOTICE, { ...payload, socketNotifyType: SOCKET_NOTIFY_TYPE.POLL_START });
  }

  public static notifyPollStopEvent(roomId: string, payload: any) {
    getSocketConnection()
      ?.socketServer?.to(roomId)
      ?.emit(EVENT_TYPE.NOTICE, { ...payload, socketNotifyType: SOCKET_NOTIFY_TYPE.POLL_STOP });
  }

  public static notifyPollUpdateEvent(roomId: string, payload: any) {
    getSocketConnection()?.socketServer?.to(roomId)?.emit(EVENT_TYPE.POLL, payload);
  }

  public static notifyStreamDetails(socket: Socket, payload: any) {
    if (!socket) {
      return;
    }
    getSocketConnection()
      .socketServer.to(`${ROOM_TYPE.STREAM}/${payload.user?.toString()}`)
      .emit(EVENT_TYPE.NOTICE, { ...payload, socketNotifyType: SOCKET_NOTIFY_TYPE.STREAM_DETAILS });
  }

  public static notifyStreamModerators(streamer: string, moderators: string[]) {
    getSocketConnection()?.socketServer?.to(`${ROOM_TYPE.STREAM}/${streamer}`)?.emit(EVENT_TYPE.NOTICE, {
      socketNotifyType: SOCKET_NOTIFY_TYPE.MODERATORS,
      moderators,
    });
  }

  public static notifyBannedMessage(user: string) {
    getSocketClients().get(user)?.emit(EVENT_TYPE.MESSAGE, {
      type: MESSAGE_TYPE.BANNED,
      message: 'You have been banned from this live stream and will no longer be able to send messages.',
    });
  }

  public static notifyUnBannedMessage(user: string) {
    getSocketClients().get(user)?.emit(EVENT_TYPE.MESSAGE, {
      type: MESSAGE_TYPE.UNBANNED,
      message: 'You have been unbanned. Welcome back!',
    });
  }

  public static notifyModeratorAssign(user: string) {
    getSocketClients().get(user)?.emit(EVENT_TYPE.MESSAGE, {
      type: MESSAGE_TYPE.ASSIGN_MODERATOR,
      message: 'Congratulations! You have been granted the moderator role.',
    });
  }

  public static notifyModeratorRevoke(user: string) {
    getSocketClients().get(user)?.emit(EVENT_TYPE.MESSAGE, {
      type: MESSAGE_TYPE.REMOVE_MODERATOR,
      message: 'Your moderator role has been revoked.',
    });
  }

  public static notifyNewFeedPost({ creator, feedId }: { creator: string; feedId: string }) {
    getSocketConnection()
      ?.socketServer?.to(SOCKET_ROOM.NOTIFICATION)
      .emit(EVENT_TYPE.NEW_FEED_AVAILABLE, { creator, feedId });
  }
}
