import { BaseService } from '_app/interfaces/baseService.interface';
import { Trending } from '_app/models';
import { mapTrendingItem } from '_app/utils';

export class TrendingService extends BaseService {
  static _sharedInstance: TrendingService = null;

  constructor() {
    super('trending-service');
  }

  public static get Instance() {
    if (!TrendingService._sharedInstance) {
      TrendingService._sharedInstance = new TrendingService();
    }
    return TrendingService._sharedInstance;
  }

  public async getTrendingList() {
    const res = await Trending.find().populate('entity');
    return res.map(mapTrendingItem);
  }
}
