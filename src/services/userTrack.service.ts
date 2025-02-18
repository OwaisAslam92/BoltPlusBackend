import { UserTrackDto, UserTrackObjectDto } from '_app/dtos';
import { deviceModel, userTrackModel, userTrackObjectModel } from '_app/models';

export class UserTrackService {
  public userTrackObject = userTrackObjectModel;
  public userTrack = userTrackModel;
  public device = deviceModel;
  static _sharedInstance: UserTrackService = null;

  static getInstance() {
    if (!UserTrackService._sharedInstance) {
      UserTrackService._sharedInstance = new UserTrackService();
    }
    return UserTrackService._sharedInstance;
  }

  public async createUserTrackObject(userTrackData: UserTrackObjectDto) {
    const userTrackObject = await this.userTrackObject.create(userTrackData);
    return userTrackObject;
  }

  public async createUserTrack(userTrackData: UserTrackDto, metadata: any, product: string) {
    const userTrackObject = await this.userTrackObject.findOne({ code: userTrackData.code });
    const userTrack = await this.userTrack.create({
      object: userTrackObject._id,
      device: userTrackData.device,
      metadata: metadata,
      product: product,
      session: userTrackData.session,
    });
    return userTrack;
  }

  public async getUserTrackObjects(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query
      ? {
          $or: [{ name: new RegExp(query, 'i') }],
        }
      : {};
    const userTrackObjectQuery = this.userTrackObject.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      userTrackObjectQuery.sort({ title: 1 });
    } else {
      userTrackObjectQuery.sort({ createdAt: -1 });
    }
    const total = await this.userTrackObject.find().merge(userTrackObjectQuery).skip(0).limit(null).countDocuments();
    const userTrackObjects = await userTrackObjectQuery;
    return {
      data: userTrackObjects || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updateUserTrackObject(userTrackObjectId: string, userTrackObjectData: UserTrackObjectDto) {
    const userTrackObject = await this.userTrackObject.findByIdAndUpdate(userTrackObjectId, userTrackObjectData, {
      new: true,
    });
    return userTrackObject;
  }

  public async deleteUserTrackObject(userTrackObjectId: string) {
    const userTrackObject = await this.userTrackObject.findByIdAndDelete(userTrackObjectId);
    return userTrackObject;
  }
}
