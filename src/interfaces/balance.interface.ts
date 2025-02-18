export interface Balance {
  id?: string;
  name: string;
  balance: number;
  contractAddress: string;
  symbol: string;
  type: string;
  supports: string[];
  decimal: number;
  logo?: string;
  usdPrice?: string;
  priceChangePercentage24h?: string;
  coingeckoId?: string;
  moonpayId?: string;
  blockchain?: string;
  isNative: boolean;
}
