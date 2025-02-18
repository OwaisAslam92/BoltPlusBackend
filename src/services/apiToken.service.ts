import * as crypto from 'crypto';
import mongoose from 'mongoose';

import { Env } from '_app/config';
import { ApiTokenDto } from '_app/dtos';
import { HttpException, NotFoundException } from '_app/exceptions';
import { BaseService } from '_app/interfaces/baseService.interface';
import { apiTokenModel } from '_app/models';

export class ApiTokenService extends BaseService {
  public apiToken = apiTokenModel;
  static _sharedInstance: ApiTokenService = null;

  constructor() {
    super('api-token-service');
  }

  static getInstance() {
    if (!ApiTokenService._sharedInstance) {
      ApiTokenService._sharedInstance = new ApiTokenService();
    }
    return ApiTokenService._sharedInstance;
  }

  public generateApiToken() {
    const token = crypto.randomBytes(32).toString('base64');
    const hash = this.hashToken(token);
    return { token, hash };
  }

  public hashToken(token: string) {
    return crypto.createHmac('sha256', Env.JWT_SECRET).update(token).digest('hex');
  }

  public async parseApiToken(token: string) {
    const hash = this.hashToken(token);
    const tokenObject = await this.apiToken.findOneAndUpdate({ hash }, { lastUsedAt: Date.now() });
    if (!tokenObject) {
      throw new HttpException(401, 'Invalid api token provided.');
    }

    if (tokenObject.expireAt && tokenObject.expireAt < new Date()) {
      throw new HttpException(401, 'Api token expired.');
    }

    return true;
  }

  public async createToken(tokenData: ApiTokenDto) {
    const { token, hash } = this.generateApiToken();
    const result = await this.apiToken.create({
      ...tokenData,
      token: `${token?.slice(0, 8)}********`,
      hash,
    });

    return { ...result.toJSON(), token };
  }

  public async getTokens(limit: number, page: number) {
    const tokenQuery = this.apiToken
      .find({})
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await this.apiToken.find().merge(tokenQuery).skip(0).limit(null).countDocuments();
    const tokens: any = await tokenQuery;
    return {
      data: tokens || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updateToken(tokenId: string, tokenData: ApiTokenDto) {
    const token = await this.apiToken.findByIdAndUpdate(
      new mongoose.Types.ObjectId(tokenId),
      {
        title: tokenData.title,
        description: tokenData.description,
        expireAt: tokenData.expireAt,
      },
      { new: true },
    );
    if (!token) {
      throw new NotFoundException('Token');
    }
    return token;
  }

  public async deleteToken(tokenId: string) {
    const token = await this.apiToken.findByIdAndDelete(tokenId);
    return token;
  }
}
