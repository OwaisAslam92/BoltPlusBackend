export interface BoltId {
  _id: string;
  type: 'channel' | 'user' | 'nft_profile';
  url: string;
  originId: string;
  createdAt: Date;
  updatedAt: Date;
}
