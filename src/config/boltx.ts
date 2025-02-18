import { Network } from '_app/interfaces';

export const COVALENT_BASE_ENDPOINT = 'https://api.covalenthq.com/v1';
export const COINGECKO_BASE_ENDPOINT = 'https://pro-api.coingecko.com/api/v3';
export const VIEWBLOCK_URL = 'https://api.viewblock.io/v2/zilliqa';

export const ETHEREUM_NETWORK: Network = {
  'eth-mainnet': {
    blockviewerUrl: 'https://etherscan.io',
  },
  'eth-goerli': {
    blockviewerUrl: 'https://goerli.etherscan.io',
  },
};

export const POLYGON_NETWORK: Network = {
  'matic-mainnet': {
    blockviewerUrl: 'https://polygonscan.com',
  },
  'matic-mumbai': {
    blockviewerUrl: 'https://mumbai.polygonscan.com',
  },
};

export const ZILLIQA_NETWORK: Network = {
  '1': {
    chain: 'mainnet',
  },
  '333': {
    chain: 'testnet',
  },
};

export const BSC_NETWORK: Network = {
  'bsc-mainnet': {
    blockviewerUrl: 'https://bscscan.com',
  },
  'bsc-testnet': {
    blockviewerUrl: 'https://testnet.bscscan.com',
  },
};
