export interface WhitelistToken {
  _id?: string;
  name: string;
  symbol: string;
  contractAddress: string;
  coingeckoId: string;
  blockchain: string;
  tokenDecimal: number;
  price: number;
  priceUpdatedAt: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TrxRequest {
  tokenAddress: string;
  tokenFrom: string;
  tokenTo: string;
  amount: string;
  time: string;
  signature: string;
}
