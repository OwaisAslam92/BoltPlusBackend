const fs = require('fs');
const pinataSDK = require('@pinata/sdk');
const pinata = pinataSDK(process.env.PINATA_API_KEY, process.env.PINATA_SECRET_KEY);

export class IpfsService {
  static _sharedInstance: IpfsService = null;

  static getInstance() {
    if (!IpfsService._sharedInstance) {
      IpfsService._sharedInstance = new IpfsService();
    }
    return IpfsService._sharedInstance;
  }

  public correctionName(name: string) {
    let result = '';
    const chars = Array.from(name);
    chars.forEach((ch) => {
      if (/[^a-zA-Z0-9]/.test(ch) === false) {
        result = result + ch;
      } else {
        result = result + ch.charCodeAt(0).toString(16);
      }
    });
    return result;
  }

  public async uploadImageToIpfs(image: any, name: string) {
    const readableStreamForFile = fs.createReadStream(image);
    const options = {
      pinataMetadata: {
        name: name + '.png',
      },
      pinataOptions: {
        cidVersion: 0,
      },
    };

    try {
      const res = await pinata.pinFileToIPFS(readableStreamForFile, options);
      return res?.IpfsHash;
    } catch (e) {
      console.log(e);
      return null;
    }
  }

  public async uploadMetadataToIpfs(jsonBody: any, name: string) {
    const options = {
      pinataMetadata: {
        name: name + '.json',
      },
      pinataOptions: {
        cidVersion: 0,
      },
    };

    try {
      const res = await pinata.pinJSONToIPFS(jsonBody, options);
      return res?.IpfsHash;
    } catch (e) {
      console.log(e);
      return null;
    }
  }
}
