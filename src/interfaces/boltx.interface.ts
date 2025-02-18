export interface TokenTransaction {
  txHash: string;
  direction: string; // in | out
  status: boolean;
  from: string;
  to: string;
  value: string;
  fee: string;
  timestamp: string;
  link: {
    name: string;
    site: string;
    url: string;
  };
}

export interface BoltXQuery {
  chainId?: string;
  contractAddress?: string;
}

export interface Network {
  [id: string]: {
    blockviewerUrl?: string;
    chain?: string;
  };
}
