import axios from 'axios';

import { WhitelistTokenDto } from '_app/dtos';
import { whitelistTokenModel } from '_app/models';

const AxiosInstance = axios.create();

export class WhitelistTokenService {
  public whitelistedToken = whitelistTokenModel;

  static _sharedInstance: WhitelistTokenService = null;

  static getInstance() {
    if (!WhitelistTokenService._sharedInstance) {
      WhitelistTokenService._sharedInstance = new WhitelistTokenService();
    }
    return WhitelistTokenService._sharedInstance;
  }

  public async createWhitelistToken(tokenData: WhitelistTokenDto) {
    const token = await this.whitelistedToken.create(tokenData);
    return token;
  }

  public async getWhitelistTokens(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query
      ? {
          $or: [{ name: new RegExp(query, 'i') }],
        }
      : {};
    const tokenQuery = this.whitelistedToken.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      tokenQuery.sort({ title: 1 });
    } else {
      tokenQuery.sort({ createdAt: -1 });
    }
    const total = await this.whitelistedToken.find().merge(tokenQuery).skip(0).limit(null).countDocuments();
    const tokens = await tokenQuery;
    return {
      data: tokens || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updateWhitelistToken(tokenId: string, tokenData: WhitelistTokenDto) {
    const token = await this.whitelistedToken.findByIdAndUpdate(tokenId, tokenData, { new: true });
    return token;
  }

  public async deleteWhitelistToken(tokenId: string) {
    const token = await this.whitelistedToken.findByIdAndDelete(tokenId);
    return token;
  }

  // public async getAndUpdateTokenPrice(tokenId: string, coingeckoId: string){
  //   const now = Date.now();
  //   try {
  //     const {data} = await AxiosInstance.get(
  //       `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coingeckoId}&per_page=100&page=1&sparkline=false`,
  //     );
  //     const items = <any[]>data;
  //     for(let i=0; i<items.length; i++){
  //       if(items[i].id == coingeckoId){
  //         const token = await this.whitelistedToken.findByIdAndUpdate(tokenId, {price: items[i].current_price, priceUpdatedAt: now}, { new: true });
  //         console.log(items[i].current_price);
  //       }
  //     }
  //     return 1;

  //   } catch (error) {
  //     return 0;
  //   }
  // }

  public async getAndUpdateTokenPrice(tokenId: string[], coingeckoId: string[]) {
    try {
      const { data } = await AxiosInstance.get(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coingeckoId}&per_page=100&page=1&sparkline=false`,
      );

      const res = new Map();
      const now = Date.now();
      const items = <any[]>data;
      for (let i = 0; i < items.length; i++) {
        for (let j = 0; j < coingeckoId.length; j++)
          if (items[i].id == coingeckoId[j]) {
            await this.whitelistedToken.findByIdAndUpdate(
              tokenId[j],
              { price: items[i].current_price, priceUpdatedAt: now },
              { new: true },
            );
            res.set(coingeckoId[j], items[i].current_price);
          }
      }
      return res;
    } catch (error) {
      return null;
    }
  }
}
