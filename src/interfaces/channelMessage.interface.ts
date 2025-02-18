export interface ChannelMessage {
  _id: string;
  channel: string;
  sender: string;
  type: string;
  message: string;
  draftContent: string;
  createdAt?: Date;
  updatedAt?: Date;
}
