import axios from 'axios';

import { Env } from '_app/config';
import { COINGECKO_BASE_ENDPOINT } from '_app/config/boltx';
import { HttpException } from '_app/exceptions';
import { Balance } from '_app/interfaces';

import { TokenService } from './token.service';

export class CoingeckoService {
  private tokenService = new TokenService();

  static _sharedInstance: CoingeckoService = null;

  static getInstance() {
    if (!CoingeckoService._sharedInstance) {
      CoingeckoService._sharedInstance = new CoingeckoService();
    }
    return CoingeckoService._sharedInstance;
  }

  public async appendCoingeckoData(balances: Balance[]): Promise<Balance[]> {
    try {
      const newBalances: Balance[] = await Promise.all(
        balances.map(async (balance) => {
          const token = await this.tokenService.getTokenByContractAddress(balance.contractAddress);
          return {
            ...balance,
            name: token ? token.name : balance.name,
            symbol: token ? token.symbol : balance.symbol,
            coingeckoId: token ? token.coingeckoId : null,
            moonpayId: token ? token.moonpayId : null,
            blockchain: token ? token.blockchain : null,
          };
        }),
      );

      const coingeckoIds = newBalances.map((item) => item.coingeckoId).filter((item) => item && item !== '');

      if (coingeckoIds.length) {
        const { data }: any = await axios.get(
          `${COINGECKO_BASE_ENDPOINT}/coins/markets?vs_currency=usd&ids=${coingeckoIds}`,
          {
            params: {
              x_cg_pro_api_key: Env.COINGECKO_API_KEY,
            },
          },
        );

        const newBalancesWithPrice: Balance[] = newBalances.map((balance) => {
          const coingecko = data.find((item: any) => item.id === balance.coingeckoId);

          return {
            ...balance,
            logo: coingecko ? coingecko.image : balance.logo,
            usdPrice: coingecko ? coingecko.current_price : balance.usdPrice,
            priceChangePercentage24h: coingecko ? coingecko.price_change_percentage_24h : null,
          };
        });

        return newBalancesWithPrice;
      }

      return newBalances;
    } catch (error) {
      throw new HttpException(404, 'Error fetching coingecko details');
    }
  }

  public async getTopGainer() {
    try {
      const { data }: any = await axios.get(
        `${COINGECKO_BASE_ENDPOINT}/coins/markets?vs_currency=usd&price_change_percentage=24h&per_page=50&order=market_cap_desc`,
      );

      return data
        .map((item: any) => {
          return {
            image: item.image,
            name: item.name,
            symbol: item.symbol,
            usd: item.current_price || 0,
            usd_24h_change: item.price_change_percentage_24h_in_currency,
            id: item.id,
          };
        })
        .sort((a: any, b: any) => b.usd_24h_change - a.usd_24h_change);
    } catch (error) {
      throw new HttpException(404, 'Error fetching top gainer');
    }
  }

  public async getTopLosers() {
    try {
      const { data }: any = await axios.get(
        `${COINGECKO_BASE_ENDPOINT}/coins/markets?vs_currency=usd&price_change_percentage=24h&per_page=50&order=market_cap_desc`,
      );

      return data
        .map((item: any) => {
          return {
            image: item.image,
            name: item.name,
            symbol: item.symbol,
            usd: item.current_price || 0,
            usd_24h_change: item.price_change_percentage_24h_in_currency,
            id: item.id,
          };
        })
        .sort((a: any, b: any) => a.usd_24h_change - b.usd_24h_change);
    } catch (error) {
      throw new HttpException(404, 'Error fetching top loser');
    }
  }

  public async getTopVolume() {
    try {
      const { data }: any = await axios.get(
        `${COINGECKO_BASE_ENDPOINT}/coins/markets?vs_currency=usd&price_change_percentage=24h&per_page=50&order=market_cap_desc`,
      );

      return data
        .map((item: any) => {
          return {
            image: item.image,
            name: item.name,
            symbol: item.symbol,
            usd: item.current_price || 0,
            usd_24h_change: item.price_change_percentage_24h_in_currency,
            id: item.id,
          };
        })
        .sort((a: any, b: any) => b.volume - a.volume);
    } catch (error) {
      throw new HttpException(404, 'Error fetching top volume');
    }
  }
}
