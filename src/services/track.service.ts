import { FeedImpressionDto, LiveViewDto } from '_app/dtos';
import { TrackInfo, User } from '_app/interfaces';
import { deviceModel, impressionModel, liveViewModel, trackModel } from '_app/models';
import { getIpAddressInfo } from '_app/utils';

export class TrackService {
  public track = trackModel;
  public device = deviceModel;
  public impression = impressionModel;
  public liveView = liveViewModel;

  static _sharedInstance: TrackService = null;

  static getInstance() {
    if (!TrackService._sharedInstance) {
      TrackService._sharedInstance = new TrackService();
    }
    return TrackService._sharedInstance;
  }

  public async updateDevice(device: string, data: any) {
    try {
      await this.device.findByIdAndUpdate(device, data, { upsert: true });
    } catch (error) {
      console.log(error);
    }
  }

  public async createTrack(trackData: TrackInfo) {
    try {
      await this.track.create(trackData);
    } catch (error) {
      console.log(error);
    }
    return;
  }

  public async createFeedImpression(feedImpressionData: FeedImpressionDto, trackInfo: TrackInfo, user: User) {
    const ipAddressInfo: any = await getIpAddressInfo(trackInfo.ipAddress);
    const record = await this.impression.create({
      ...feedImpressionData,
      user: user._id,
      ipAddress: trackInfo.ipAddress,
      platform: trackInfo.platform,
      country: ipAddressInfo?.code,
    });
    return record;
  }

  public async createLiveView(liveViewData: LiveViewDto, trackInfo: TrackInfo, user: User) {
    const ipAddressInfo: any = await getIpAddressInfo(trackInfo.ipAddress);
    const record = await this.liveView.create({
      ...liveViewData,
      user: user._id,
      ipAddress: trackInfo.ipAddress,
      platform: trackInfo.platform,
      country: ipAddressInfo?.code,
    });
    return record;
  }
}
