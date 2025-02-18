import { RadioStationDto } from '_app/dtos';
import { STATUS } from '_app/enums';
import { radioStationFollowModel, radioStationModel, trendingRadioStationModel } from '_app/models';

export class RadioStationService {
  public radioStation = radioStationModel;
  public radioStationFollow = radioStationFollowModel;
  public trendingRadioStation = trendingRadioStationModel;
  static _sharedInstance: RadioStationService = null;

  static getInstance() {
    if (!RadioStationService._sharedInstance) {
      RadioStationService._sharedInstance = new RadioStationService();
    }
    return RadioStationService._sharedInstance;
  }

  public async getRadioStation(radioStationId: string) {
    const radioStation = await this.radioStation.findById(radioStationId);
    return radioStation;
  }

  public async createRadioStation(radioStationData: RadioStationDto, creator: string = null) {
    const radioStation = await this.radioStation.create({
      creator,
      ...radioStationData,
    });
    return radioStation;
  }

  public async updateRadioStation(radioStationId: string, radioStationData: RadioStationDto) {
    const radioStation = await this.radioStation.findByIdAndUpdate(radioStationId, radioStationData, { new: true });
    return radioStation;
  }

  public async deleteRadioStation(radioStationId: string) {
    const radioStation = await this.radioStation.findByIdAndDelete(radioStationId);
    return radioStation;
  }

  public async getRadioStations(
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy?: string,
    product?: string,
  ) {
    const filter: any = query
      ? {
          $or: [{ title: new RegExp(query, 'i') }, { description: new RegExp(query, 'i') }],
        }
      : {};
    if (product !== 'admin') {
      filter.status = STATUS.ACTIVE;
    }
    const radioStationQuery = this.radioStation.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      radioStationQuery.sort({ title: 1 });
    } else {
      radioStationQuery.sort({ createdAt: -1 });
    }
    const total = await this.radioStation.find().merge(radioStationQuery).skip(0).limit(null).countDocuments();
    const radioStations = await radioStationQuery.populate('trending');
    return {
      data: radioStations || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getTrendingRadioStations(limit: number) {
    const channels = await this.trendingRadioStation
      .find({})
      .sort({ order: 1, createdAt: -1 })
      .limit(limit)
      .populate('radioStation');
    return channels?.map((item) => item.radioStation);
  }

  public async followRadioStation(follow: boolean, radioStationId: string, userId: string) {
    if (follow) {
      await this.radioStationFollow.findOneAndUpdate(
        { radioStation: radioStationId, user: userId },
        {},
        { upsert: true },
      );
    } else {
      await this.radioStationFollow.findOneAndDelete({ radioStation: radioStationId, user: userId });
    }
    return true;
  }

  public async getFollowedRadioStations(userId: string) {
    const radioStations = await this.radioStationFollow.aggregate([
      { $match: { user: userId } },
      {
        $lookup: {
          from: 'radio_stations',
          as: 'radioStation',
          localField: 'radioStation',
          foreignField: '_id',
        },
      },
      { $unwind: '$radioStation' },
      { $project: { _id: 0, radioStation: 1 } },
    ]);
    return radioStations;
  }

  public async addTrendingRadioStation(id: string) {
    return await this.trendingRadioStation.findOneAndUpdate(
      { radioStation: id },
      { order: 1, status: STATUS.ACTIVE },
      { upsert: true },
    );
  }

  public async deleteTrendingRadioStation(id: string) {
    return await this.trendingRadioStation.findOneAndDelete({ radioStation: id });
  }
}
