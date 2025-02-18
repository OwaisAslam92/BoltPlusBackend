export const getSignatureMessage = (walletAddress: string, nonce: string) => {
  const message = `Welcome to Bolt+\n\nPlease Sign to authenticate your wallet.\nThis request will not trigger a blockchain transaction or cost any gas fees.\n\nWallet address:\n${walletAddress}\n\nNonce:\n${nonce}`;
  return message;
};
