import { createShardedAdapter } from '@socket.io/redis-adapter';
import * as http from 'http';
import mongoose from 'mongoose';
import * as redis from 'redis';
import { Socket, Server as SocketServer } from 'socket.io';

import { ROOM_TYPE } from '_app/enums';
import { SocketRequestWithUser, User } from '_app/interfaces';

import { MessageService, SocketService } from '../services';
import { socketAuthMiddleware } from './middlewares';

const REDIS_CLIENT_URI = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
let connection: SocketApp = null;
class SocketApp {
  static _sharedInstance: SocketApp = null;
  public socketServer: SocketServer;
  public messageService = MessageService.getInstance();
  public socketClients: Map<string, Socket> = new Map();
  public mutedUsersByChannel: Map<string, string[]> = new Map(); // <channelId, mutedUserId>
  public bannedUsersByChannel: Map<string, string[]> = new Map(); // <channelId, mutedUserId>
  public moderatorsByChannel: Map<string, string[]> = new Map(); // <channelId, moderatorUserId>
  public typingUsersByChannel: Map<string, Map<string, Partial<User>>> = new Map(); // <channelId, user map>

  constructor() {}

  async connect(server: http.Server) {
    const pubClient = redis.createClient({ url: REDIS_CLIENT_URI });
    const subClient = pubClient.duplicate();
    await Promise.all([pubClient.connect(), subClient.connect()]);
    this.socketServer = new SocketServer(server, {
      cors: {
        origin: [
          'http://localhost:3000',
          'http://localhost:4000',
          'https://staging.boltplus.tv',
          'https://boltplus.tv',
          'https://staging.vidaa.boltplus.tv',
          'https://vidaa.boltplus.tv',
          'https://vidaa-next.boltplus.tv',
          'https://staging.vidaa-next.boltplus.tv',
          '*.lt',
        ],
        credentials: true,
      },
      transports: ['websocket'],
      allowEIO3: true,
      pingTimeout: 60000,
      adapter: createShardedAdapter(pubClient, subClient),
    });

    this.socketServer.use(socketAuthMiddleware()); // Initialize Middlewares

    this.socketServer.on('connection', this.createSocketInstance);
  }

  public createSocketInstance = (socket: Socket) => {
    const userId = (socket?.request as SocketRequestWithUser)?.user?.id || new mongoose.Types.ObjectId();
    if (userId) {
      this.socketClients.set(userId?.toString(), socket);
      return new SocketService(socket);
    }
  };

  public sendEvent(room: string, eventType: string, data: any) {
    try {
      this.socketServer.to(room).emit(eventType, data);
    } catch (error) {
      console.log(error);
    }
  }

  static init(server: http.Server) {
    if (!connection) {
      connection = new SocketApp();
      connection.connect(server);
    }
  }

  static getConnection() {
    if (!connection) {
      throw new Error('no active connection');
    }
    return connection;
  }
}

export function initSocketConnect(server: http.Server) {
  return SocketApp.init(server);
}

export function getSocketConnection() {
  return SocketApp.getConnection();
}

export function getSocketClients() {
  return getSocketConnection().socketClients;
}

export function getMutedUsersByChannel() {
  return getSocketConnection().mutedUsersByChannel;
}

export function getBannedUsersByChannel() {
  return getSocketConnection().bannedUsersByChannel;
}

export function getModeratorsByChannel() {
  return getSocketConnection().moderatorsByChannel;
}

export function getTypingUsersByChannel() {
  return getSocketConnection().typingUsersByChannel;
}

export async function getLiveViewsByChannel(channelType: ROOM_TYPE, id: string) {
  const room = `${channelType}/${id}`;
  const clients = await getSocketConnection()?.socketServer?.sockets?.in(room)?.fetchSockets();
  return clients?.length || 0;
}
