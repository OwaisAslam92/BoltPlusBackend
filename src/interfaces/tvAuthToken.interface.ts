export interface TvAuthToken {
  _id: string;
  identity: string;
  token?: string;
  nonce: string;
  status: string;
  expiresAt: Date;
}
