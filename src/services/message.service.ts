import mongoose, { AnyObject } from 'mongoose';

import { MessageSearchDto } from '_app/dtos';
import { ChannelMessage, NftMessage, StreamMessage } from '_app/interfaces';
import { channelMessageModel, nftMessageModel, streamMessageModel, userModel } from '_app/models';

export class MessageService {
  public channelMessage = channelMessageModel;
  public nftMessage = nftMessageModel;
  public streamMessage = streamMessageModel;
  public user = userModel;

  static _sharedInstance: MessageService = null;

  static getInstance() {
    if (!MessageService._sharedInstance) {
      MessageService._sharedInstance = new MessageService();
    }
    return MessageService._sharedInstance;
  }

  public async createChannelMessage(channelMessage: ChannelMessage) {
    const channel = await this.channelMessage.create({
      ...channelMessage,
    });
    return channel;
  }

  public async getChannelMessages(channelId: string, lastId: string = undefined) {
    const query = this.channelMessage
      .find(lastId ? { _id: { $lt: lastId }, channel: channelId } : { channel: channelId })
      .sort({ createdAt: -1 })
      .limit(50);
    const messages = await query.populate({
      path: 'sender',
      select: { _id: 1, fullName: 1, photoUrl: 1, username: 1, firstName: 1, lastName: 1 },
      strictPopulate: false,
    });
    return messages || [];
  }

  public async createNftMessage(nftMessage: NftMessage) {
    const data = await this.nftMessage.create({
      ...nftMessage,
    });
    return data;
  }

  public async getNftMessages(nftProfileId: string, lastId: string = undefined) {
    const query = this.nftMessage
      .find(lastId ? { _id: { $lt: lastId }, nft: nftProfileId } : { nft: nftProfileId })
      .sort({ createdAt: -1 })
      .limit(50);
    const messages = await query.populate({
      path: 'sender',
      select: { _id: 1, fullName: 1, photoUrl: 1, username: 1, firstName: 1, lastName: 1 },
      strictPopulate: false,
    });
    return messages || [];
  }

  public async createStreamMessage(streamMessage: StreamMessage) {
    const message = await this.streamMessage.create({
      ...streamMessage,
    });
    return message;
  }

  public async getStreamMessages(streamProfileId: string, lastId: string = undefined) {
    const query = this.streamMessage
      .find(lastId ? { _id: { $lt: lastId }, stream: streamProfileId } : { stream: streamProfileId })
      .sort({ createdAt: -1 })
      .limit(50);
    const messages = await query.populate({
      path: 'sender',
      select: { _id: 1, fullName: 1, photoUrl: 1, username: 1, firstName: 1, lastName: 1 },
      strictPopulate: false,
    });
    return messages || [];
  }

  public async searchMessages(messageSearchData: MessageSearchDto) {
    const { queryType } = messageSearchData;
    let { query } = messageSearchData;
    if (queryType == 'sender') {
      const user = await this.user.findOne({ username: query });
      query = user.id;
    }
    const filter: any = {};
    filter[queryType] = queryType === 'message' ? new RegExp(query, 'i') : query;
    const feeds = await this.streamMessage.find(filter).populate('sender');
    return feeds;
  }

  public async deleteAllMessage(username: string) {
    const user = await this.user.findOne({ username });
    if (user) {
      await this.streamMessage.deleteMany({ sender: user.id });
    }
    return;
  }

  public async deleteMessage(messageId: string) {
    await this.streamMessage.findOneAndDelete(new mongoose.Types.ObjectId(messageId));
    return;
  }
}
