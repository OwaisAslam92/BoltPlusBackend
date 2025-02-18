import axios from 'axios';

import { Env } from '_app/config';
import { BSC_NETWORK, COVALENT_BASE_ENDPOINT, ETHEREUM_NETWORK, POLYGON_NETWORK } from '_app/config/boltx';
import { BLOCKCHAIN } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { Balance } from '_app/interfaces';
import { TokenTransaction } from '_app/interfaces';
import { formatToken } from '_app/utils';

export class CovalentService {
  static _sharedInstance: CovalentService = null;

  static getInstance() {
    if (!CovalentService._sharedInstance) {
      CovalentService._sharedInstance = new CovalentService();
    }
    return CovalentService._sharedInstance;
  }

  public async getEthereumBalance(address: string, chainId: string = 'eth-mainnet'): Promise<Balance[]> {
    try {
      const { data }: any = await axios.get(`${COVALENT_BASE_ENDPOINT}/${chainId}/address/${address}/balances_v2/`, {
        params: {
          key: Env.COVALENT_KEY,
        },
      });

      if (!data.data || !data.data.items) {
        return [];
      }

      return data.data.items
        .filter((item: any) => item.balance > 0)
        .map((item: any) => {
          return {
            balance: +formatToken(item.balance, item.contract_decimals),
            name: item.contract_name,
            contractAddress: item.native_token ? item.contract_ticker_symbol : item.contract_address,
            symbol: item.contract_ticker_symbol,
            type: BLOCKCHAIN.ETHEREUM,
            supports: item.supports_erc,
            decimal: item.contract_decimals,
            logo: item.logo_url,
            usdPrice: item.quote_rate,
            isNative: item.native_token,
          };
        });
    } catch (error) {
      throw new HttpException(404, 'Error fetching ethereum balance');
    }
  }

  public async getPolygonBalance(address: string, chainId: string = 'matic-mainnet'): Promise<Balance[]> {
    try {
      const { data = [] }: any = await axios.get(
        `${COVALENT_BASE_ENDPOINT}/${chainId}/address/${address}/balances_v2/`,
        {
          params: {
            key: Env.COVALENT_KEY,
          },
        },
      );

      if (!data.data || !data.data.items) {
        return [];
      }

      return data.data.items
        .filter((item: any) => item.balance > 0)
        .map((item: any) => {
          return {
            balance: +formatToken(item.balance, item.contract_decimals),
            name: item.contract_name,
            contractAddress: item.contract_address,
            symbol: item.contract_ticker_symbol,
            type: BLOCKCHAIN.POLYGON,
            supports: item.supports_erc,
            decimal: item.contract_decimals,
            logo: item.logo_url,
            usdPrice: item.quote_rate,
            isNative: item.native_token,
          };
        });
    } catch (error) {
      throw new HttpException(404, 'Error fetching polygon balance');
    }
  }

  public async getBscBalance(address: string, chainId: string = 'bsc-mainnet'): Promise<Balance[]> {
    try {
      const { data = [] }: any = await axios.get(
        `${COVALENT_BASE_ENDPOINT}/${chainId}/address/${address}/balances_v2/`,
        {
          params: {
            key: Env.COVALENT_KEY,
          },
        },
      );

      if (!data.data || !data.data.items) {
        return [];
      }

      return data.data.items
        .filter((item: any) => item.balance > 0)
        .map((item: any) => {
          return {
            balance: +formatToken(item.balance, item.contract_decimals),
            name: item.contract_name,
            contractAddress: item.native_token ? item.contract_ticker_symbol : item.contract_address,
            symbol: item.contract_ticker_symbol,
            type: BLOCKCHAIN.BSC,
            supports: item.supports_erc,
            decimal: item.contract_decimals,
            logo: item.logo_url,
            usdPrice: item.quote_rate,
            isNative: item.native_token,
          };
        });
    } catch (error) {
      throw new HttpException(404, 'Error fetching bsc balance');
    }
  }

  public async getEthereumTransactions(address: string, chainId: string = 'eth-mainnet'): Promise<TokenTransaction[]> {
    try {
      const { data }: any = await axios.get(
        `${COVALENT_BASE_ENDPOINT}/${chainId}/address/${address}/transactions_v3/`,
        {
          params: {
            key: Env.COVALENT_KEY,
            // format: "JSON",
            'quote-currency': 'USD',
            'page-size': 50,
          },
        },
      );

      if (!data.data || !data.data.items) {
        return [];
      }

      return data.data.items.map((item: any) => {
        return {
          txHash: item.tx_hash,
          direction: this.getDirection(item, address),
          status: item.successful,
          from: item.from_address,
          to: item.to_address,
          value: +item.value / Math.pow(10, 18),
          fee: item.gas_price ? formatToken(`${item.gas_price}`, 18) : 'N/A',
          timestamp: item.block_signed_at,
          link: {
            name: 'Etherscan',
            site: 'etherscan.io',
            url: `${ETHEREUM_NETWORK[chainId].blockviewerUrl}/tx/${item.tx_hash}`,
          },
        };
      });
    } catch (error) {
      throw new HttpException(404, 'Error fetching ethereum transactions');
    }
  }

  private getDirection(item: any, address: string) {
    if (item.to_address) {
      if (item.to_address.toLowerCase() === address.toLowerCase()) {
        return 'in';
      }
      return 'out';
    }

    return 'out';
  }

  public async getEthereumERC20Transactions(
    address: string,
    contractAddress: string,
    chainId: string = 'eth-mainnet',
  ): Promise<TokenTransaction[]> {
    try {
      const { data }: any = await axios.get(`${COVALENT_BASE_ENDPOINT}/${chainId}/address/${address}/transfers_v2/`, {
        params: {
          key: Env.COVALENT_KEY,
          'contract-address': contractAddress,
          'page-size': 50,
        },
      });

      if (!data.data || !data.data.items) {
        return [];
      }

      return data.data.items.map((item: any) => {
        return {
          txHash: item.tx_hash,
          direction: item.transfers[0].transfer_type.toLowerCase(),
          status: item.successful,
          from: item.from_address,
          to: item.to_address,
          value: item.transfers[0].delta
            ? formatToken(item.transfers[0].delta, item.transfers[0].contract_decimals)
            : 0,
          fee: item.gas_price ? formatToken(`${item.gas_price}`, 18) : 'N/A',
          timestamp: item.block_signed_at,
          link: {
            name: 'Etherscan',
            site: 'etherscan.io',
            url: `${ETHEREUM_NETWORK[chainId].blockviewerUrl}/tx/${item.tx_hash}`,
          },
        };
      });
    } catch (error) {
      throw new HttpException(404, 'Error fetching ethereum erc20 transactions');
    }
  }

  public async getPolygonTransactions(address: string, chainId: string = 'matic-mainnet'): Promise<TokenTransaction[]> {
    try {
      const { data }: any = await axios.get(
        `${COVALENT_BASE_ENDPOINT}/${chainId}/address/${address}/transactions_v2/`,
        {
          params: {
            key: Env.COVALENT_KEY,
            format: 'JSON',
            'quote-currency': 'USD',
            'page-size': 50,
          },
        },
      );

      if (!data.data || !data.data.items) {
        return [];
      }

      return data.data.items.map((item: any) => {
        return {
          txHash: item.tx_hash,
          direction: this.getDirection(item, address),
          status: item.successful,
          from: item.from_address,
          to: item.to_address,
          value: +item.value / Math.pow(10, 18),
          fee: item.gas_price ? formatToken(`${item.gas_price}`, 18) : 'N/A',
          timestamp: item.block_signed_at,
          link: {
            name: 'Polygonscan',
            site: 'polygonscan.com',
            url: `${POLYGON_NETWORK[chainId].blockviewerUrl}/tx/${item.tx_hash}`,
          },
        };
      });
    } catch (error) {
      throw new HttpException(404, 'Error fetching polygon transactions');
    }
  }

  public async getPolygonERC20Transactions(
    address: string,
    contractAddress: string,
    chainId: string = 'matic-mainnet',
  ): Promise<TokenTransaction[]> {
    try {
      const { data }: any = await axios.get(`${COVALENT_BASE_ENDPOINT}/${chainId}/address/${address}/transfers_v2/`, {
        params: {
          key: Env.COVALENT_KEY,
          'contract-address': contractAddress,
          'page-size': 50,
        },
      });

      if (!data.data || !data.data.items) {
        return [];
      }

      return data.data.items.map((item: any) => {
        return {
          txHash: item.tx_hash,
          direction: item.transfers[0].transfer_type.toLowerCase(),
          status: item.successful,
          from: item.from_address,
          to: item.to_address,
          value: item.transfers[0].delta
            ? formatToken(item.transfers[0].delta, item.transfers[0].contract_decimals)
            : 0,
          fee: item.gas_price ? formatToken(`${item.gas_price}`, 18) : 'N/A',
          timestamp: item.block_signed_at,
          link: {
            name: 'Polygonscan',
            site: 'polygonscan.com',
            url: `${POLYGON_NETWORK[chainId].blockviewerUrl}/tx/${item.tx_hash}`,
          },
        };
      });
    } catch (error) {
      throw new HttpException(404, 'Error fetching polygon erc20 transactions');
    }
  }

  public async getBscTransactions(address: string, chainId: string = 'bsc-mainnet'): Promise<TokenTransaction[]> {
    try {
      const { data }: any = await axios.get(
        `${COVALENT_BASE_ENDPOINT}/${chainId}/address/${address}/transactions_v2/`,
        {
          params: {
            key: Env.COVALENT_KEY,
            format: 'JSON',
            'quote-currency': 'USD',
            'page-size': 50,
          },
        },
      );

      if (!data.data || !data.data.items) {
        return [];
      }

      return data.data.items.map((item: any) => {
        return {
          txHash: item.tx_hash,
          direction: this.getDirection(item, address),
          status: item.successful,
          from: item.from_address,
          to: item.to_address,
          value: +item.value / Math.pow(10, 18),
          fee: item.gas_price ? formatToken(`${item.gas_price}`, 18) : 'N/A',
          timestamp: item.block_signed_at,
          link: {
            name: 'BscScan',
            site: 'bscscan.com',
            url: `${BSC_NETWORK[chainId].blockviewerUrl}/tx/${item.tx_hash}`,
          },
        };
      });
    } catch (error) {
      throw new HttpException(404, 'Error fetching bsc transactions');
    }
  }

  public async getBscBEP20Transactions(
    address: string,
    contractAddress: string,
    chainId: string = 'bsc-mainnet',
  ): Promise<TokenTransaction[]> {
    try {
      const { data }: any = await axios.get(`${COVALENT_BASE_ENDPOINT}/${chainId}/address/${address}/transfers_v2/`, {
        params: {
          key: Env.COVALENT_KEY,
          'contract-address': contractAddress,
          'page-size': 50,
        },
      });

      if (!data.data || !data.data.items) {
        return [];
      }

      return data.data.items.map((item: any) => {
        return {
          txHash: item.tx_hash,
          direction: item.transfers[0].transfer_type.toLowerCase(),
          status: item.successful,
          from: item.from_address,
          to: item.to_address,
          value: item.transfers[0].delta
            ? formatToken(item.transfers[0].delta, item.transfers[0].contract_decimals)
            : 0,
          fee: item.gas_price ? formatToken(`${item.gas_price}`, 18) : 'N/A',
          timestamp: item.block_signed_at,
          link: {
            name: 'BscScan',
            site: 'bscscan.com',
            url: `${BSC_NETWORK[chainId].blockviewerUrl}/tx/${item.tx_hash}`,
          },
        };
      });
    } catch (error) {
      throw new HttpException(404, 'Error fetching bsc bep20 transactions');
    }
  }
}
