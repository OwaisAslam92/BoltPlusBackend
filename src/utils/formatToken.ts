import { BN, units, validation } from '@zilliqa-js/util';
import { ethers } from 'ethers';

import { getSignatureMessage } from './w3SignatureMessage';

export const formatToken = (val: number | string | any, decimals: number) => {
  return ethers.utils.formatUnits(val.toString(), decimals);
};

export const parseToken = (val: number | string | any, decimals: number) => {
  return ethers.utils.parseUnits(val.toString(), decimals);
};

export const fromQa = (amount: number) => units.fromQa(new BN(amount), units.Units.Zil);

export const isZilAddress = (bech32Address: string) => validation.isBech32(bech32Address);

export const verifySignature = (walletAddress: string, nonce: string, signature: string) => {
  const address = ethers.utils.verifyMessage(getSignatureMessage(walletAddress, nonce), signature);
  return address;
};
