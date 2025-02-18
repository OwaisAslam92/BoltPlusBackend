import { TokenDto } from '_app/dtos';
import { STATUS } from '_app/enums';
import { tokenModel } from '_app/models';

export class TokenService {
  public token = tokenModel;
  static _sharedInstance: TokenService = null;

  static getInstance() {
    if (!TokenService._sharedInstance) {
      TokenService._sharedInstance = new TokenService();
    }
    return TokenService._sharedInstance;
  }

  public async createToken(tokenData: TokenDto) {
    const token = await this.token.create(tokenData);
    return token;
  }

  public async getTokens(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query
      ? {
          $or: [{ name: new RegExp(query, 'i') }],
        }
      : {};
    const tokenQuery = this.token.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      tokenQuery.sort({ title: 1 });
    } else {
      tokenQuery.sort({ createdAt: -1 });
    }
    const total = await this.token.find().merge(tokenQuery).skip(0).limit(null).countDocuments();
    const tokens = await tokenQuery;
    return {
      data: tokens || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getTokensByBlockchain(blockchain: string) {
    const token = await this.token.find({ blockchain, status: STATUS.ACTIVE });
    return token;
  }

  public async getTokenByContractAddress(contractAddress: string) {
    const token = await this.token.findOne({ contractAddress });
    return token;
  }

  public async updateToken(tokenId: string, tokenData: TokenDto) {
    const token = await this.token.findByIdAndUpdate(tokenId, tokenData, { new: true });
    return token;
  }

  public async deleteToken(tokenId: string) {
    const token = await this.token.findByIdAndDelete(tokenId);
    return token;
  }
}
