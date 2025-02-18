import { AdvertisementDto } from '_app/dtos';
import { advertisementModel } from '_app/models';

export class AdvertisementService {
  public advertisement = advertisementModel;
  static _sharedInstance: AdvertisementService = null;

  static getInstance() {
    if (!AdvertisementService._sharedInstance) {
      AdvertisementService._sharedInstance = new AdvertisementService();
    }
    return AdvertisementService._sharedInstance;
  }

  public async createAdvertisement(advertisementData: AdvertisementDto) {
    const advertisement = await this.advertisement.create(advertisementData);
    return advertisement;
  }

  public async getAdvertisements(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query
      ? {
          $or: [{ name: new RegExp(query, 'i') }],
        }
      : {};
    const advertisementQuery = this.advertisement.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      advertisementQuery.sort({ title: 1 });
    } else {
      advertisementQuery.sort({ createdAt: -1 });
    }
    const total = await this.advertisement.find().merge(advertisementQuery).skip(0).limit(null).countDocuments();
    const advertisements = await advertisementQuery;
    return {
      data: advertisements || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updateAdvertisement(advertisementId: string, advertisementData: AdvertisementDto) {
    const advertisement = await this.advertisement.findByIdAndUpdate(advertisementId, advertisementData, { new: true });
    return advertisement;
  }

  public async deleteAdvertisement(advertisementId: string) {
    const advertisement = await this.advertisement.findByIdAndDelete(advertisementId);
    return advertisement;
  }
}
