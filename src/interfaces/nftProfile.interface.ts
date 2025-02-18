import { STATUS } from '_app/enums';

export interface NftProfile {
  _id: string;
  contractAddress: string;
  slug: string;
  status: STATUS;
  order?: number;
  channel?: string;
  user?: string;
  nftId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NftFollow {
  _id: string;
  user: string;
  nftProfile: string;
  createdAt?: Date;
  updatedAt?: Date;
}
