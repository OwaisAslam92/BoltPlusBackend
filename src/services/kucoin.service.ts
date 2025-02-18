import * as moment from 'moment';

import { SearchQueryDto } from '_app/dtos';
import { BaseService } from '_app/interfaces/baseService.interface';
import { kucoinTransactionModel, kucoinVolumeModel } from '_app/models';

export class KucoinService extends BaseService {
  private kucoinTransaction = kucoinTransactionModel;
  private kucoinVolume = kucoinVolumeModel;
  static _sharedInstance: KucoinService = null;

  constructor() {
    super('kucoin-service');
  }

  public static get Instance() {
    if (!KucoinService._sharedInstance) {
      KucoinService._sharedInstance = new KucoinService();
    }
    return KucoinService._sharedInstance;
  }

  public async getTransactions(page: number = 1, limit: number = 20, query: SearchQueryDto) {
    const transactionQuery = this.kucoinTransaction
      .find()
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await this.kucoinTransaction.find({}).merge({}).skip(0).limit(null).countDocuments();
    const data = await transactionQuery.sort({ createdAt: -1 });
    return {
      data: data || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async saveTransaction(data: any) {
    return await this.kucoinTransaction.findOneAndUpdate(
      { apiKey: data?.apiKey, symbol: data?.symbol },
      { ...data },
      { upsert: true, new: true },
    );
  }

  public async getVolumes(page: number = 1, limit: number = 20, query: SearchQueryDto) {
    const volumesQuery = this.kucoinVolume
      .find()
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await this.kucoinVolume.find({}).merge({}).skip(0).limit(null).countDocuments();
    const data = await volumesQuery.sort({ createdAt: -1 });
    return {
      data: data || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async saveVolume(data: any) {
    const volume = await this.kucoinVolume.findOneAndUpdate(
      { apiKey: data?.apiKey, symbol: data?.symbol },
      { ...data },
      { upsert: true, new: true },
    );

    const transaction = await this.kucoinTransaction.findOne({ apiKey: data?.apiKey, symbol: data?.symbol });
    transaction.totalVolume = (volume.sizeInBase || 0) + (transaction.totalVolume || 0);

    const isNewDay = moment().startOf('day').isAfter(moment(transaction.updatedAt).startOf('day'));

    transaction.todayVolume = (isNewDay ? 0 : transaction.todayVolume || 0) + (volume.sizeInBase || 0);
    await transaction.save();

    return volume;
  }
}
