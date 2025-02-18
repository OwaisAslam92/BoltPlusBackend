export enum ROOM_TYPE {
  CHANNEL = 'channel',
  NFT = 'nft',
  STREAM = 'stream',
}

export enum MESSAGE_TYPE {
  TEXT = 'text',
  IMAGE = 'image',
  GIPHY = 'giphy',
  VIDEO = 'video',
  AUDIO = 'audio',
  GIFT = 'gift',
  TIP = 'tip',
  NOTICE = 'notice',
  POLL = 'poll',
  ASSIGN_MODERATOR = 'assignModerator',
  REMOVE_MODERATOR = 'removeModerator',
  BANNED = 'banned',
  UNBANNED = 'unbanned',
}

export enum EVENT_TYPE {
  JOIN = 'join',
  SEND_MESSAGE = 'sendMessage',
  LEAVE = 'leave',
  DISCONNECT = 'disconnect',
  ERROR = 'error',
  MESSAGE = 'message',
  GIFT = 'gift',
  TIP = 'tip',
  NOTICE = 'notice',
  VIEWER = 'viewer',
  STREAM = 'stream',
  POLL = 'poll',
  NEW_FEED_AVAILABLE = 'new_feed_available',
  SUSPEND_ACCOUNT = 'suspend_account',
  USER_TYPING = 'user_typing',
}

export enum SOCKET_ROOM {
  NOTIFICATION = 'notification',
  TV = 'tv',
}

export enum SOCKET_NOTIFY_TYPE {
  POLL_START = 'poll_start',
  POLL_STOP = 'poll_stop',
  TRANSACTION = 'transaction',
  STREAM_DETAILS = 'stream_details',
  MODERATORS = 'moderators',
}
