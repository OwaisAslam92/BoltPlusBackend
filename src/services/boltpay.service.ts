// import { BigNumber } from "ethers";
import { Env } from '_app/config';
import { BOLTPAY_ABI } from '_app/config/abi/boltpay.abi';
import { ERC20_ABI } from '_app/config/abi/erc20.abi';
import { parseToken } from '_app/utils';

// import Web3 from "web3";
const Web3 = require('web3');

// const BOLTPAY_CONTRACT_ADDRESS = "0x3336b7295e37c17c4ff0eD89b244773F70985AE0";
// const BOLTPAY_OWNER_ADDRESS = "0xEAa0Bfe899E2d76A81C4C06391657A9D18AB3bc7";

// const TRUSTED_SIGNER_PUBLIC_KEY = "0xEAa0Bfe899E2d76A81C4C06391657A9D18AB3bc7";
// const TRUSTED_SIGNER_PRIVATE_KEY = "0x0199954e3ed993ac96e79d4485a080d35d5976cd632889680eaa029d579cf8ff";

export class BoltpayService {
  public web3 = new Web3(
    new Web3.providers.HttpProvider('https://goerli.infura.io/v3/6b430d4af6cd4b4981793d27fe4fa660'),
  );
  public boltpayContract = new this.web3.eth.Contract(BOLTPAY_ABI, Env.BOLTPAY_CONTRACT_ADDRESS, {
    from: Env.BOLTPAY_OWNER_ADDRESS,
  });

  static _sharedInstance: BoltpayService = null;

  static getInstance() {
    if (!BoltpayService._sharedInstance) {
      BoltpayService._sharedInstance = new BoltpayService();
    }
    return BoltpayService._sharedInstance;
  }

  public async addWhitelist(contractAddress: string, fee: number) {
    const data = await this.boltpayContract.methods
      .addWhitelist(contractAddress, fee)
      .send({ from: Env.BOLTPAY_OWNER_ADDRESS });
    return data;
  }

  public async updateWhitelist(contractAddress: string, fee: number) {
    const data = await this.boltpayContract.methods
      .updateFee(contractAddress, fee)
      .send({ from: Env.BOLTPAY_OWNER_ADDRESS });
    return data;
  }

  public async removeWhitelist(contractAddress: string) {
    const data = await this.boltpayContract.methods
      .removeWhitelist(contractAddress)
      .send({ from: Env.BOLTPAY_OWNER_ADDRESS });
    return data;
  }

  public async getWhitelist(contractAddress: string) {
    const data = await this.boltpayContract.methods.whiteTokenList(contractAddress).call();
    return data;
  }

  public async getTokenDetail(walletAddress: string, contractAddress: string) {
    const tokenContract = new this.web3.eth.Contract(ERC20_ABI, contractAddress, {
      from: walletAddress,
    });

    const decimal = await tokenContract.methods.decimals().call();

    return { decimal };
  }

  public async signTransaction(
    tokenAddress: string,
    tokenFrom: string,
    tokenTo: string,
    amount: string,
    feeInToken: string,
  ) {
    const { decimal } = await this.getTokenDetail(tokenFrom, tokenAddress);

    const parsedAmount = parseToken(+amount, decimal);

    let calldata = '';
    // get the function signature by hashing it and retrieving the first 4 bytes
    const fnSignature = this.web3.utils
      .keccak256('transferFrom(address,address,address,uint128,uint128)')
      .substring(0, 10);
    const fnParams = this.web3.eth.abi.encodeParameters(
      ['address', 'address', 'address', 'uint128', 'uint128'],
      [tokenAddress, tokenFrom, tokenTo, parsedAmount, feeInToken],
    );

    calldata = fnSignature + fnParams.substring(2);

    const tx = {
      from: Env.TRUSTED_SIGNER_PUBLIC_KEY,
      to: Env.BOLTPAY_CONTRACT_ADDRESS,
      gas: 200000,
      value: 0,
      data: calldata,
    };
    const res = await this.web3.eth.accounts.signTransaction(tx, Env.TRUSTED_SIGNER_PRIVATE_KEY);
    return res;
  }

  public async verifyTransaction(
    tokenAddress: string,
    tokenFrom: string,
    tokenTo: string,
    amount: string,
    time: string,
    signature: string,
  ) {
    //check time
    // const times = Number(time);
    // if(times + 20 < Date.now()/1000)
    //   return false;

    const { decimal } = await this.getTokenDetail(tokenFrom, tokenAddress);

    const parsedAmount = parseToken(+amount, decimal);

    const fnParams = this.web3.eth.abi.encodeParameters(
      ['address', 'address', 'address', 'uint128', 'uint32'],
      [tokenAddress, tokenFrom, tokenTo, parsedAmount, Number(time)],
    );
    const paramsHash = this.web3.utils.keccak256(fnParams);
    const recoveredAddr = this.web3.eth.accounts.recover(paramsHash, signature, false);
    return recoveredAddr === tokenFrom;
  }

  public calculateTransactionFee(ethPrice: number, tokenPrice: number, tokenDecimal: number): number {
    const gasPrice = 0.000000015085525817; // ETH
    const gasUsed = 90187;
    const gasFeeETH = gasPrice * gasUsed;
    const gasFeeToken = Math.ceil((gasFeeETH * ethPrice) / tokenPrice) * Math.pow(10, tokenDecimal);
    return gasFeeToken;
  }
}
