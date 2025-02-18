export interface Token {
  _id?: string;
  name: string;
  symbol: string;
  contractAddress: string;
  tokenDecimal: number;
  coingeckoId: string;
  moonpayId: string;
  blockchain: string;
  createdAt: Date;
  updatedAt: Date;
  logo: string;
  usdPrice: string;
  priceChangePercentage24h: string;
}
