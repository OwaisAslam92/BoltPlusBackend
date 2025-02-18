import { CampaignDto } from '_app/dtos/campaign.dto';
import { STATUS } from '_app/enums';
import { campaignClickModel, campaignImpressionModel, campaignModel } from '_app/models';
import { generateRandomString } from '_app/utils';

export class CampaignService {
  public campaign = campaignModel;
  public campaignClick = campaignClickModel;
  public campaignImpression = campaignImpressionModel;

  public BASE_URL = 'https://api.boltplus.tv/c';

  static _sharedInstance: CampaignService = null;

  static getInstance() {
    if (!CampaignService._sharedInstance) {
      CampaignService._sharedInstance = new CampaignService();
    }
    return CampaignService._sharedInstance;
  }

  public async createCampaign(campaignData: CampaignDto) {
    const randomStr = generateRandomString(4);
    const shortUrl = `${this.BASE_URL}/${randomStr}`;
    const campaign = await this.campaign.create({
      ...campaignData,
      identify: randomStr,
      shortUrl: shortUrl,
      status: STATUS.ACTIVE,
    });
    return campaign;
  }

  public async getCampaigns(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query
      ? {
          $or: [{ name: new RegExp(query, 'i') }, { description: new RegExp(query, 'i') }],
        }
      : {};
    const campaignQuery = this.campaign.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      campaignQuery.sort({ name: 1 });
    } else {
      campaignQuery.sort({ createdAt: -1 });
    }
    const total = await this.campaign.find().merge(campaignQuery).skip(0).limit(null).countDocuments();
    const campaigns = await campaignQuery;
    return {
      data: campaigns || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async createClickRecord(identify: string, ipAddress: string, country: string, referer: string, metadata: any) {
    const campaign = await this.campaign.findOne({ identify: identify });
    const campaignClick = await this.campaignClick.create({
      campaign: campaign.id,
      ipAddress: ipAddress,
      country: country,
      referer: referer,
      metadata: metadata,
    });
    return { targetUrl: campaign.targetUrl, cid: campaignClick.id };
  }

  public async createImpressionRecord(
    identify: string,
    ipAddress: string,
    country: string,
    referer: string,
    metadata: any,
  ) {
    const campaign = await this.campaign.findOne({ identify: identify });
    await this.campaignImpression.create({
      campaign: campaign.id,
      ipAddress: ipAddress,
      country: country,
      referer: referer,
      metadata: metadata,
    });
    return campaign.targetUrl;
  }
}
