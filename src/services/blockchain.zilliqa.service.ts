import { fromBech32Address, toBech32Address } from '@zilliqa-js/crypto';
import { Zilliqa } from '@zilliqa-js/zilliqa';
import axios from 'axios';

import { Env } from '_app/config';
import { VIEWBLOCK_URL, ZILLIQA_NETWORK } from '_app/config/boltx';
import { BLOCKCHAIN } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { Balance, Collection, TokenTransaction } from '_app/interfaces';
import { fromQa, isZilAddress } from '_app/utils';

import { TokenService } from '.';

export class ZilliqaService {
  private zilliqa = new Zilliqa('https://api.zilliqa.com');
  private tokenService = new TokenService();

  // this part is temporary, will add this on db with admin functions
  private ARKY_NFT_CONTRACT_ADDRESSES = [
    'zil167flx79fykulp57ykmh9gnf3curcnyux6dcj5e',
    'zil1vuev67ecznx6r7f40ypjvsxw2ecfcrqn37338h',
    'zil1eeunaphhw5kujp5rdzqvhtgasaumv5fg5gz794',
    'zil17fwwwtmegd787fdcat5daccmn2krtgpv9wnc93',
    'zil1rdu5xjtynxswc7hpeprkezvkt3z8dxv0stjlqr',
    'zil1a5zc4jgzzghjq37t6dxmfuewuckgf9v4u9et24',
    'zil1kcu64h7xfhx4gesm245a9jqlmghq5kahxzp5h4',
    'zil1ddz8udx329dln9fh0c54yy7yf2s8s4trd2le4y',
  ];

  static _sharedInstance: ZilliqaService = null;

  static getInstance() {
    if (!ZilliqaService._sharedInstance) {
      ZilliqaService._sharedInstance = new ZilliqaService();
    }
    return ZilliqaService._sharedInstance;
  }

  public walletFromMnemonic(phrase: string) {
    const address = this.zilliqa.wallet.addByMnemonic(phrase, 0);

    const bech32Address = toBech32Address(address);

    return { address: bech32Address };
  }

  public async getZilliqaBalances(address: string): Promise<Balance[]> {
    try {
      const zilliqaBalance = await this.getZilliqaBalance(address);
      const zrc2Balances = await this.getAllZRC2Balances(address);

      const filterBalance = zrc2Balances.filter((token: any) => token.balance > 0);

      return [zilliqaBalance, ...filterBalance];
    } catch (error) {
      throw new HttpException(404, 'Error fetching zilliqa and zrc2 balances');
    }
  }

  private async getZilliqaBalance(address: string): Promise<Balance> {
    try {
      const balanceObj = await this.zilliqa.blockchain.getBalance(fromBech32Address(address));
      const qnBalance = balanceObj?.result?.balance ?? 0;

      return {
        balance: parseFloat(fromQa(qnBalance)),
        name: 'Zilliqa',
        contractAddress: 'zil',
        symbol: 'zil',
        type: BLOCKCHAIN.ZILLIQA,
        decimal: 18,
        supports: [],
        isNative: true,
      };
    } catch (e) {
      throw new HttpException(404, 'Error fetching zilliqa balance');
    }
  }

  private async getAllZRC2Balances(address: string): Promise<Balance[]> {
    try {
      const tokens = await this.tokenService.getTokensByBlockchain(BLOCKCHAIN.ZILLIQA);
      const filteredTokens = tokens.filter((item) => isZilAddress(item.contractAddress));

      if (!filteredTokens.length) {
        return [];
      }

      const promise = filteredTokens.map(async (token) => {
        const balance = await this.getZRC2Balance(address, token.contractAddress, token.tokenDecimal.toString());
        return {
          balance,
          name: token.name,
          contractAddress: token.contractAddress,
          symbol: token.symbol.toLowerCase(),
          type: BLOCKCHAIN.ZILLIQA,
          supports: ['zrc2'],
          decimal: token.tokenDecimal,
          isNative: false,
        };
      });

      return Promise.all(promise);
    } catch (error) {
      throw new HttpException(404, 'Error fetching zrc2 balances');
    }
  }

  private async getZRC2Balance(address: string, contractAddress: string, tokenDecimal: string) {
    try {
      const base16FromAddress = fromBech32Address(address).toLocaleLowerCase();
      const deployedContract = this.zilliqa.contracts.at(contractAddress);
      const bal = await deployedContract.getSubState('balances', [base16FromAddress]);

      if (!bal || !bal.balances) {
        return 0;
      }

      const balance = bal.balances[base16FromAddress];

      return parseFloat(balance) / Math.pow(10, parseInt(tokenDecimal, 10));
    } catch (err) {
      throw new HttpException(404, 'Error fetching zrc2 balance');
    }
  }

  public async getZilliqaTransactions(
    address: string,
    chainId: string = '1',
    page: number = 1,
    type: string = 'normal',
  ): Promise<TokenTransaction[]> {
    try {
      const { data }: any = await axios.get(`${VIEWBLOCK_URL}/addresses/${address}/txs`, {
        params: {
          network: ZILLIQA_NETWORK[chainId].chain,
          page,
          type,
        },
        headers: {
          'X-APIKEY': Env.VIEWBLOCK_KEY,
          'Content-Type': 'application/json',
        },
      });

      if (!data.docs.length) {
        return [];
      }

      const transaction = data.docs.map((item: any) => {
        return {
          txHash: item.hash,
          direction: item.direction,
          status: item.receiptSuccess,
          from: item.from,
          to: item.to,
          value: fromQa(item.value),
          fee: fromQa(item.fee),
          timestamp: +item.timestamp,
          link: {
            name: 'Viewblock',
            site: 'viewblock.io',
            url: `https://viewblock.io/zilliqa/tx/${item.hash}?network=${ZILLIQA_NETWORK[chainId].chain}`,
          },
        };
      });

      return transaction;
    } catch (error) {
      throw new HttpException(404, 'Error fetching zilliqa transactions');
    }
  }

  public async getZilliqaZRC2Transactions(
    address: string,
    contractAddress: string,
    chainId: string = '1',
    page: number = 1,
    type: string = 'tokens',
  ): Promise<TokenTransaction[]> {
    try {
      const { data }: any = await axios.get(`${VIEWBLOCK_URL}/addresses/${address}/txs`, {
        params: {
          network: ZILLIQA_NETWORK[chainId].chain,
          page,
          type,
          token: contractAddress,
        },
        headers: {
          'X-APIKEY': Env.VIEWBLOCK_KEY,
          'Content-Type': 'application/json',
        },
      });

      if (!data.docs.length) {
        return [];
      }

      const transactions = data.docs
        .map((item: any) => {
          return {
            txHash: item.hash,
            direction: item.direction,
            status: true,
            from: item.from,
            to: item.to,
            value: item.value,
            fee: fromQa(item.fee),
            timestamp: +item.timestamp,
            link: {
              name: 'Viewblock',
              site: 'viewblock.io',
              url: `https://viewblock.io/zilliqa/tx/${item.hash}?network=${ZILLIQA_NETWORK[chainId].chain}`,
            },
          };
        })
        .sort((a: TokenTransaction, b: TokenTransaction) => {
          return +b.timestamp - +a.timestamp;
        });

      return transactions;
    } catch (error) {
      throw new HttpException(404, 'Error fetching zrc2 transactions');
    }
  }

  public async getZilliqaNFTs(address: string): Promise<Collection[]> {
    try {
      const data = await Promise.all(
        this.ARKY_NFT_CONTRACT_ADDRESSES.map(async (contractAddress) => {
          const contract = this.zilliqa.contracts.at(contractAddress);
          const { token_owners } = await contract.getSubState('token_owners');
          const { token_uris } = await contract.getSubState('token_uris');

          const format = Object.keys(token_owners).reduce((acc: any, item: any) => {
            return [
              ...acc,
              {
                tokenId: item,
                contractAddress,
                owner: token_owners[item],
                tokenUri: {
                  raw: token_uris[item],
                },
              },
            ];
          }, []);

          return format;
        }),
      );
      const flatData = [].concat(...data);

      const filtered = flatData.filter((item) => {
        return item.owner.toUpperCase() === address.toUpperCase();
      });

      const fetchData = await Promise.all(
        filtered.map(async (item) => {
          return axios
            .get(item.tokenUri.raw)
            .then((res) => {
              return {
                ...item,
                rawData: res.data,
              };
            })
            .catch((e) => {
              return {
                ...item,
                rawData: null,
              };
            });
        }),
      );

      const formatData = fetchData.map((item: any) => {
        return {
          contractAddress: item.contractAddress,
          type: BLOCKCHAIN.ZILLIQA,
          contract: {
            address: item.contractAddress,
          },
          id: {
            tokenId: item.tokenId,
            tokenMetaData: {
              tokenType: 'N/A',
            },
          },
          title: item.rawData.title || 'NFT',
          description: item.rawData.description || 'N/A',
          metadata: {
            title: item.rawData.title || 'NFT',
            description: item.rawData.description || 'N/A',
            attributes: item.rawData.attributes || [],
            mediaType: item.rawData.media_type,
            image: item.rawData.image,
            video: item.rawData.video,
            audio: item.rawData.audio,
          },
          contractMetadata: {
            name: 'N/A',
            symbol: 'N/A',
            tokenType: 'N/A',
          },
        };
      });

      const format = formatData.reduce((acc: any, item: any) => {
        return {
          ...acc,
          [item.contractAddress]: {
            type: item.type,
            contractMetadata: item.contractMetadata,
            nfts: [...(acc[item.contractAddress] ? acc[item.contractAddress].nfts : []), item],
          },
        };
      }, {});

      return Object.values(format);
    } catch (error) {
      throw new HttpException(404, 'Error fetching zilliqa NFTs');
    }
  }
}
