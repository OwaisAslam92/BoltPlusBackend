export interface ApiToken {
  id: string;
  title: string;
  description?: string;
  token: string;
  hash: string;
  expireAt?: Date;
  lastUsedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
