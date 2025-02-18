import mongoose from 'mongoose';

import { CreateCdnDto, UpdateCdnDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { BaseService } from '_app/interfaces/baseService.interface';
import { cdnModel } from '_app/models';

export class CDNService extends BaseService {
  public model = cdnModel;
  static _sharedInstance: CDNService = null;

  constructor() {
    super('cdn-service');
  }

  static getInstance() {
    if (!CDNService._sharedInstance) {
      CDNService._sharedInstance = new CDNService();
    }
    return CDNService._sharedInstance;
  }

  public async createCDN(data: CreateCdnDto) {
    return await this.model.create(data);
  }

  public async getCDNs(limit: number, page: number) {
    const query = this.model
      .find({})
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await this.model.find().merge(query).skip(0).limit(null).countDocuments();
    const cdns: any = await query;
    return {
      data: cdns || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updateCDN(cdnId: string, data: UpdateCdnDto) {
    const cdn = await this.model.findByIdAndUpdate(new mongoose.Types.ObjectId(cdnId), data, { new: true });
    if (!cdn) {
      throw new NotFoundException('CDN');
    }
    return cdn;
  }

  public async deleteCDN(cdnId: string) {
    const cdn = await this.model.findByIdAndDelete(cdnId);
    return cdn;
  }
}
