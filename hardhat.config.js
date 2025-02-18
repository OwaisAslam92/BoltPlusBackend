/**
 * @type import('hardhat/config').HardhatUserConfig
 */
require('dotenv').config();
require('@nomiclabs/hardhat-web3');
require('@nomiclabs/hardhat-ethers');
const { API_URL_MUMBAI, BOLT_WALLET_PRIVATE_KEY } = process.env;
module.exports = {
  solidity: '0.8.9',
  defaultNetwork: 'mumbai',
  networks: {
    hardhat: {},
    mumbai: {
      url: API_URL_MUMBAI,
      accounts: [`0x${BOLT_WALLET_PRIVATE_KEY}`],
    },
  },
};
