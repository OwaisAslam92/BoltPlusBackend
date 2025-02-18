import { isObjectIdOrHexString } from 'mongoose';

import { NftProfileDto } from '_app/dtos';
import { NftProfile, User } from '_app/interfaces';
import { nftProfileFollowModel, nftProfileModel, trackModel, userModel } from '_app/models';

export class NftProfileService {
  public nftProfile = nftProfileModel;
  public track = trackModel;
  public user = userModel;
  public nftProfileFollow = nftProfileFollowModel;
  static _sharedInstance: NftProfileService = null;

  static getInstance() {
    if (!NftProfileService._sharedInstance) {
      NftProfileService._sharedInstance = new NftProfileService();
    }

    return NftProfileService._sharedInstance;
  }

  public async getNftCreator(nftProfileId: string, user?: User) {
    const nftProfile = await (isObjectIdOrHexString(nftProfileId)
      ? this.nftProfile.findById(nftProfileId).populate({
          path: 'followed',
          match: () => ({ user: user?._id }),
        })
      : this.getNftCreatorBySlug(nftProfileId, user));
    return nftProfile;
  }

  public async getNftProfileByNftId(nftId: string) {
    return await this.nftProfile.findOne({ nftId });
  }

  public async getNftCreatorBySlug(slug: string, user?: User) {
    const nftProfile = await this.nftProfile.findOne({ slug: slug }).populate({
      path: 'followed',
      match: () => ({ user: user?._id }),
    });
    return nftProfile;
  }

  public async createNftCreator(nftProfileData: NftProfileDto) {
    const total = await this.nftProfile.find().countDocuments();
    const nftProfile = await this.nftProfile.create({ ...nftProfileData, order: total });
    return nftProfile;
  }

  public async updateNftCreator(nftProfileId: string, nftProfileData: NftProfileDto) {
    const nftProfile = await this.nftProfile.findByIdAndUpdate(nftProfileId, nftProfileData, { new: true });
    return nftProfile;
  }

  public async updateNftOrder(nftProfileId: string, order: number) {
    const { order: originOrder } = await this.nftProfile.findById(nftProfileId);
    if (order === originOrder) {
      return true;
    }
    if (order < originOrder) {
      await this.nftProfile.updateMany(
        { _id: { $ne: nftProfileId }, $and: [{ order: { $gte: order } }, { order: { $lt: originOrder } }] },
        { $inc: { order: 1 } },
      );
    } else {
      await this.nftProfile.updateMany({ order: order }, { $set: { order: originOrder } });
    }

    await this.nftProfile.findByIdAndUpdate(nftProfileId, { order });
    return true;
  }

  public async deleteNftCreator(nftProfileId: string) {
    const nftProfile = await this.nftProfile.findByIdAndDelete(nftProfileId);
    return nftProfile;
  }

  public async getNftCreators(limit: number | null, page: number, skip: number, user?: User, orderBy?: string) {
    const nftProfileQuery = this.nftProfile.find().skip(skip).limit(limit);

    if (orderBy) {
      nftProfileQuery.sort({ createdAt: 1 });
    } else {
      nftProfileQuery.sort({ order: 1 });
    }
    if (user) {
      nftProfileQuery.populate({ path: 'followed', match: () => ({ user: user?._id }) });
    }

    const total = await this.nftProfile.find().merge(nftProfileQuery).skip(0).limit(null).countDocuments();

    const nftCreators = await nftProfileQuery;

    return {
      data: nftCreators || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getTrendingNftProfiles() {
    const nftProfiles = await this.nftProfile.find().sort({ createdAt: -1 }).limit(5);
    return nftProfiles;
  }

  public async followNftProfile(follow: boolean, channelId: string, userId: string) {
    if (follow) {
      await this.nftProfileFollow.findOneAndUpdate({ nftProfile: channelId, user: userId }, {}, { upsert: true });
    } else {
      await this.nftProfileFollow.findOneAndDelete({ nftProfile: channelId, user: userId });
    }
    return true;
  }

  public async getAnalytics(nftProfile: NftProfile) {
    const impressions = await this.track.aggregate([
      {
        $facet: {
          days: [
            {
              $match: {
                endpoint: `/entity/${nftProfile.nftId}`,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }, '-', { $toString: '$day' }],
                },
                total: { $sum: 1 },
              },
            },
          ],
          months: [
            {
              $match: {
                endpoint: `/entity/${nftProfile.nftId}`,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }],
                },
                total: { $sum: 1 },
              },
            },
          ],
          years: [
            {
              $match: {
                endpoint: `/entity/${nftProfile.nftId}`,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
              },
            },
            {
              $group: {
                _id: {
                  $toString: '$year',
                },
                total: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);
    return { impressions };
  }
}
