export interface NftMessage {
  _id: string;
  nft: string;
  sender: string;
  type: string;
  message: string;
  draftContent: string;
  createdAt?: Date;
  updatedAt?: Date;
}
