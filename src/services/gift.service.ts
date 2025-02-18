import { GiftDto } from '_app/dtos';
import { giftModel } from '_app/models';

export class GiftService {
  public gift = giftModel;

  static _sharedInstance: GiftService = null;

  static getInstance() {
    if (!GiftService._sharedInstance) {
      GiftService._sharedInstance = new GiftService();
    }
    return GiftService._sharedInstance;
  }

  public async createGift(giftData: GiftDto) {
    const gift = await this.gift.create(giftData);
    return gift;
  }

  public async getGifts(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query
      ? {
          $or: [{ name: new RegExp(query, 'i') }],
        }
      : {};
    const giftQuery = this.gift.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      giftQuery.sort({ title: 1 });
    } else {
      giftQuery.sort({ createdAt: -1 });
    }
    const total = await this.gift.find().merge(giftQuery).skip(0).limit(null).countDocuments();
    const gifts = await giftQuery;
    return {
      data: gifts || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updateGift(giftId: string, giftData: GiftDto) {
    const gift = await this.gift.findByIdAndUpdate(giftId, giftData, { new: true });
    return gift;
  }

  public async deleteGift(giftId: string) {
    const gift = await this.gift.findByIdAndDelete(giftId);
    return gift;
  }
}
