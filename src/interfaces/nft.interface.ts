export interface Collection {
  contractAddress: string;
  type: string;
  contractMetadata: {
    name: string;
    symbol: string;
    tokenType: string;
  };
  nfts: NFT[];
}

export interface NFT {
  contract: {
    address: string;
  };
  id: {
    tokenId: string;
    tokenMetadata: {
      tokenType: string;
    };
  };
  balance: number;
  title: string;
  description: string;
  tokenUri: {
    raw: string;
    gateway: string;
  };
  media: [
    {
      raw: string;
      gateway: string;
    },
  ];
  metadata: {
    metadata: any;
    attributes: any;
  };
  timeLastUpdated: string;
  error: string;
  contractAddress: string;
}
