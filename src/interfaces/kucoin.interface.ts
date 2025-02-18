export interface KucoinTransaction {
  apiKey: string;
  symbol: string;
  accountName: string;
  onSellingOrders: number;
  onSellingAmount: number;
  onBuyingOrders: number;
  onBuyingAmount: number;
  balanceOfBase: number;
  balanceOfAsset: number;
  totalVolume: number;
  todayVolume: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface KucoinVolume {
  apiKey: string;
  symbol: string;
  tradeId: string;
  sizeInBase: number;
  sizeInAsset: number;
  buyPrice: number;
  sellPrice: number;
  createdAt: Date;
  updatedAt: Date;
}
