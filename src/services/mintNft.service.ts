import { BOLTZAP_CONFIG } from '_app/config';
import { MintDto } from '_app/dtos';
import { AlreadyExistsException, HttpException } from '_app/exceptions';
import { epgModel } from '_app/models';
import { createNftImage } from '_app/utils/canvas';

import { IpfsService } from './ipfs.service';

const hre = require('hardhat');

export class MintService {
  public ipfsService = new IpfsService();
  static _sharedInstance: MintService = null;
  public boltzapContract: any;
  public contractOwnerAccount: any;

  static getInstance() {
    if (!MintService._sharedInstance) {
      MintService._sharedInstance = new MintService();
    }
    return MintService._sharedInstance;
  }

  async initContract() {
    const accounts = await hre.ethers.getSigners();
    this.contractOwnerAccount = accounts[0];
    this.boltzapContract = await hre.ethers.getContractAt(BOLTZAP_CONFIG.ABI.abi, process.env.BOLTZAP_MUMBAI);
  }

  public async freeAvailable() {
    //init contract
    await this.initContract();
    //check fee required
    const isNeededMintFee = await this.boltzapContract.isNeededMintFee();
    return { isNeededMintFee };
  }

  public async nameAvailable(name: string) {
    //init contract
    await this.initContract();
    //check name available
    const nameAvailable = await this.boltzapContract.usableName(name);
    return { nameAvailable };
  }

  public async generateImage(name: string) {
    //init contract
    await this.initContract();
    //check name exists
    if (!(await this.boltzapContract.usableName(name))) {
      throw new AlreadyExistsException(`Name ${name} already exists`);
    }
    // create nft image
    const imageFile = await createNftImage(`${name}.matters`);
    //upload image to ipfs
    const asciiName = this.ipfsService.correctionName(name);
    const imageUri = await this.ipfsService.uploadImageToIpfs(imageFile, asciiName);
    if (imageUri) {
      const nftMetadata = {
        name: `${name}.matters`,
        description: 'This is BoltZap Collection',
        image: `ipfs://${imageUri}`,
      };
      //upload metadata to ipfs
      const tokenUri = await this.ipfsService.uploadMetadataToIpfs(nftMetadata, asciiName);
      return { tokenUri };
    } else {
      throw new HttpException(404, 'Failed to generate image, Please try again later.');
    }
  }

  public async mint(mintData: MintDto) {
    //init contract
    await this.initContract();
    //check url exists
    if (!(await this.boltzapContract.usableUri(mintData.tokenUri))) {
      throw new AlreadyExistsException(`TokenUri ${mintData.tokenUri} already exists`);
    }
    //mint
    await this.boltzapContract.mintNFT(mintData.walletAddress, mintData.name, mintData.tokenUri, 0);
  }
}
