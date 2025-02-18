import axios from 'axios';

import { Env } from '_app/config';
import { BLOCKCHAIN } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { Collection, NFT } from '_app/interfaces';

export class NftService {
  static _sharedInstance: NftService = null;

  static getInstance() {
    if (!NftService._sharedInstance) {
      NftService._sharedInstance = new NftService();
    }
    return NftService._sharedInstance;
  }

  public async getEthNfts(address: string, chain: string = 'eth-mainnet'): Promise<Collection[]> {
    try {
      const { data }: any = await axios.get(`https://${chain}.g.alchemy.com/nft/v2/${Env.ALCHEMY_KEY}/getNFTs/`, {
        params: {
          owner: address,
        },
      });

      if (!data.ownedNfts) {
        return [];
      }

      const format = data.ownedNfts.map((item: NFT) => {
        return {
          ...item,
          contractAddress: item.contract.address,
        };
      });

      const groupByCollection = format.reduce((acc: any, item: NFT) => {
        return {
          ...acc,
          [item.contractAddress]: {
            data: [...(acc[item.contractAddress] ? acc[item.contractAddress].data : []), item],
          },
        };
      }, {});

      const collections = Object.keys(groupByCollection).map(async (item) => {
        const { data }: any = await axios.get(
          `https://${chain}.g.alchemy.com/nft/v2/${Env.ALCHEMY_KEY}/getContractMetadata/`,
          {
            params: {
              contractAddress: item,
            },
          },
        );

        return {
          contractAddress: item,
          type: BLOCKCHAIN.ETHEREUM,
          contractMetadata: data.contractMetadata,
          nfts: groupByCollection[item].data,
        };
      });

      return Promise.all(collections);
    } catch (error) {
      throw new HttpException(404, 'Error fetching ethereum nfts');
    }
  }

  public async getPolygonNfts(address: string, chain: string = 'polygon-mainnet'): Promise<Collection[]> {
    try {
      const { data }: any = await axios.get(`https://${chain}.g.alchemy.com/nft/v2/${Env.ALCHEMY_KEY}/getNFTs/`, {
        params: {
          owner: address,
        },
      });

      if (!data.ownedNfts) {
        return [];
      }

      const format = data.ownedNfts.map((item: NFT) => {
        return {
          ...item,
          contractAddress: item.contract.address,
        };
      });

      const groupByCollection = format.reduce((acc: any, item: NFT) => {
        return {
          ...acc,
          [item.contractAddress]: {
            data: [...(acc[item.contractAddress] ? acc[item.contractAddress].data : []), item],
          },
        };
      }, {});

      const collections = Object.keys(groupByCollection).map(async (item) => {
        const { data }: any = await axios.get(
          `https://${chain}.g.alchemy.com/nft/v2/${Env.ALCHEMY_KEY}/getContractMetadata/`,
          {
            params: {
              contractAddress: item,
            },
          },
        );

        return {
          contractAddress: item,
          type: BLOCKCHAIN.POLYGON,
          contractMetadata: data.contractMetadata,
          nfts: groupByCollection[item].data,
        };
      });

      return Promise.all(collections);
    } catch (error) {
      throw new HttpException(404, 'Error fetching polygon nfts');
    }
  }
}
