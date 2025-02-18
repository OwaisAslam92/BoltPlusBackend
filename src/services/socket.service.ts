import * as Logger from 'bunyan';
import { Server, Socket } from 'socket.io';

import { MessagePayloadDto } from '_app/dtos';
import { EVENT_TYPE, ErrorCode, ROOM_TYPE, SOCKET_ROOM } from '_app/enums';
import { MessagePayload, SOCKET_JOIN_PAYLOAD, SocketRequestWithUser, User } from '_app/interfaces';
import { streamBanModel } from '_app/models';
import {
  getBannedUsersByChannel,
  getMutedUsersByChannel,
  getSocketClients,
  getSocketConnection,
  getTypingUsersByChannel,
} from '_app/socket';
import { BoltLogger, ChatUtils, Validator, mapError } from '_app/utils';

import { LiveStreamService } from './liveStream.service';
import { MessageService } from './message.service';

export class SocketService {
  private server: Server = getSocketConnection().socketServer;
  private logger: Logger;
  private socket: Socket;
  private user: User;
  private room = '';
  private roomType: ROOM_TYPE;
  private roomId = '';
  private messageService = MessageService.getInstance();
  private streamBan = streamBanModel;
  private liveStreamService = LiveStreamService.Instance;

  constructor(socket: Socket) {
    this.socket = socket;
    this.logger = BoltLogger.getNamedLogger(`socket-instance-${(socket?.request as SocketRequestWithUser)?.user?.id}`);
    this.user = (socket?.request as SocketRequestWithUser)?.user;
    this.initialize();
  }

  private initialize() {
    this.socket.join(SOCKET_ROOM.NOTIFICATION);
    this.socket.join(SOCKET_ROOM.TV);
    this.socket.on(EVENT_TYPE.JOIN, this.onJoin);
    this.socket.on(EVENT_TYPE.SEND_MESSAGE, this.onSendMessage);
    this.socket.on(EVENT_TYPE.USER_TYPING, this.onUserTyping);
    this.socket.on(EVENT_TYPE.LEAVE, this.onLeave);
    this.socket.on(EVENT_TYPE.DISCONNECT, this.onDisconnect);
  }

  private onJoin = async ({ channelType, channelId }: SOCKET_JOIN_PAYLOAD) => {
    this.roomType = channelType;
    this.roomId = channelId;
    this.room = `${channelType}/${channelId}`;
    try {
      this.socket.join(this.room);
      const clients = await this.server.sockets.in(this.room).fetchSockets();
      this.socket.nsp.to(this.room).emit(EVENT_TYPE.VIEWER, { viewers: clients.length });
      await this.updateChannelLiveCount(clients.length);
    } catch (error) {
      this.logger.error(error);
    }
    await this.loadChannelBannedUsers();
  };

  private onSendMessage = async (payload: MessagePayloadDto) => {
    try {
      await Validator.check(payload, MessagePayloadDto);
      if (this.checkIsBanned()) {
        // muted
        this.socket.emit(EVENT_TYPE.ERROR, mapError(new Error('Unable to send message.'), ErrorCode.BANNED));
        return;
      }

      switch (this.roomType) {
        case ROOM_TYPE.CHANNEL:
          this.handleChannelMessage(payload);
          break;
        case ROOM_TYPE.NFT:
          this.handleNftMessage(payload);
          break;
        case ROOM_TYPE.STREAM:
          this.handleStreamMessage(payload);
          break;
        default:
          break;
      }
    } catch (error) {
      this.logger.error(error);
      this.socket.emit(EVENT_TYPE.ERROR, mapError(error, ErrorCode.STREAM_MESSAGE_VALIDATION));
    }
  };

  private onUserTyping = async (payload: { channelId: string; channelType: string; isTyping: boolean }) => {
    const { channelId, channelType, isTyping } = payload;
    if (!this.user) {
      return;
    }
    if (!getTypingUsersByChannel()?.get(channelId)) {
      getTypingUsersByChannel()?.set(channelId, new Map());
    }
    if (isTyping) {
      getTypingUsersByChannel()?.get(channelId)?.set(this.user.id, {
        id: this.user.id,
        username: this.user.username,
        photoUrl: this.user.photoUrl,
        fullName: this.user.fullName,
      });
    } else {
      getTypingUsersByChannel()?.get(channelId)?.delete(this.user.id);
    }
    this.sendTypingUserEvents(channelId);
  };

  private sendTypingUserEvents(channelId: string) {
    const totalTypingUsers = Array.from(getTypingUsersByChannel()?.get(channelId) || new Map())?.map(
      ([_, value]) => value,
    );
    this.socket.nsp.to(this.room).emit(EVENT_TYPE.USER_TYPING, {
      items: totalTypingUsers?.slice(0, 2),
      total: totalTypingUsers?.length || 0,
    });
  }

  private onLeave = async () => {
    try {
      this.socket.leave(this.room);
      const clients = await this.server.sockets.in(this.room).fetchSockets();
      this.socket.broadcast.to(this.room).emit(EVENT_TYPE.VIEWER, { viewers: clients.length });

      getTypingUsersByChannel()?.get(this.roomId)?.delete(this.user?.id);
      this.sendTypingUserEvents(this.roomId);

      await this.updateChannelLiveCount(clients.length);
    } catch (error) {
      this.logger.error(error);
    } finally {
      getSocketClients().delete(this.user?.id?.toString());
    }
  };

  private onDisconnect = async () => {
    if (this.room !== SOCKET_ROOM.NOTIFICATION) {
      try {
        const clients = await this.server.sockets.in(this.room).fetchSockets();
        this.socket?.to(this.room)?.emit(EVENT_TYPE.VIEWER, {
          viewers: clients,
        });
        await this.updateChannelLiveCount(clients.length);
      } catch (error) {
        this.logger.error(error);
        this.socket.emit(EVENT_TYPE.ERROR, { event: EVENT_TYPE.DISCONNECT, ...error });
      } finally {
        getSocketClients().delete(this.user?.id?.toString());
      }
    }

    getTypingUsersByChannel()?.get(this.roomId)?.delete(this.user?.id);
    this.sendTypingUserEvents(this.roomId);
  };

  private async handleChannelMessage(payload: MessagePayload) {
    if (!this.user) {
      return;
    }
    const data = ChatUtils.createLiveChannelChatObject(this.roomId, this.user, payload);
    this.messageService
      .createChannelMessage({ ...data, _id: data.id?.toString(), sender: this.user?._id?.toString() })
      .then(() => {})
      .catch((error) => {
        this.logger.error(error);
        this.socket.emit(EVENT_TYPE.ERROR, mapError(error, ErrorCode.CHANNEL_MESSAGE_CREATE));
      });
    this.server.to(this.room).emit(EVENT_TYPE.MESSAGE, data);
  }

  private handleNftMessage(payload: MessagePayload) {
    if (!this.user) {
      return;
    }
    const data = ChatUtils.createNFTChatObject(this.roomId, this.user, payload);
    this.messageService
      .createNftMessage({ ...data, _id: data.id?.toString(), sender: this.user?._id?.toString() })
      .then(() => {})
      .catch((error) => {
        this.logger.error(error);
        this.socket.emit(EVENT_TYPE.ERROR, mapError(error, ErrorCode.NFT_MESSAGE_CREATE));
      });
    this.server.to(this.room).emit(EVENT_TYPE.MESSAGE, data);
  }

  private handleStreamMessage(payload: MessagePayload) {
    if (!this.user) {
      return;
    }
    const data = ChatUtils.createLiveStreamChatObject(this.roomId, this.user, payload);
    this.messageService
      .createStreamMessage({
        ...data,
        _id: data.id?.toString(),
        sender: this.user?._id?.toString(),
      })
      .then(() => {})
      .catch((error) => {
        this.logger.error(error);
        this.socket.emit(EVENT_TYPE.ERROR, mapError(error, ErrorCode.STREAM_MESSAGE_CREATE));
      });
    this.server.to(this.room).emit(EVENT_TYPE.MESSAGE, data);
  }

  private checkIsBanned() {
    if (
      getMutedUsersByChannel().get(this.roomId)?.includes(this.user?.id?.toString()) ||
      getBannedUsersByChannel().get(this.roomId)?.includes(this.user?.id?.toString())
    ) {
      return true;
    }
    return false;
  }

  private async loadChannelBannedUsers() {
    if (!this.user) {
      return;
    }
    const data = await this.streamBan.find({ streamer: this.user?.id.toString() });
    getBannedUsersByChannel().set(
      this.user.id?.toString(),
      data.map((item) => item.user?.toString()),
    );
  }

  private async updateChannelLiveCount(count: number = 0) {
    this.liveStreamService.channelLiveViewsCount.set(this.roomId, count);

    if (this.roomId && this.roomType) {
      await this.liveStreamService.updateStreamSessionLiveCount(this.roomType, this.roomId, count);
    }
  }
}
